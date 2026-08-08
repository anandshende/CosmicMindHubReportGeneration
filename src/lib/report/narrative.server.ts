/**
 * AI narrative layer — turns computed chart data into the written report.
 * Chapters are generated in parallel batches so long tiers stay fast.
 * Server-only: reads LOVABLE_API_KEY.
 */
import type { ChartData } from "@/lib/astro/engine";
import { getTier, type ReportTier } from "@/lib/report/tiers";
import { getLanguage } from "@/lib/report/languages";

export interface ReportSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ReportNarrative {
  headline: string;
  keyThemes: string[];
  sections: ReportSection[];
  tierId: string;
  tierName: string;
  languageId?: string;
}

function compact(chart: ChartData) {
  return {
    subject: {
      name: chart.input.name,
      gender: chart.input.gender,
      birth: `${chart.input.dob} ${chart.input.tob} (${chart.input.tz})`,
      place: chart.input.place,
    },
    western: {
      sun: chart.summary.sunSign,
      moon: chart.summary.moonSign,
      ascendant: chart.summary.ascSign,
      midheaven: `${chart.midheaven.sign} ${chart.midheaven.degree.toFixed(1)}°`,
      elementBalance: chart.summary.elementBalance,
      modalityBalance: chart.summary.modalityBalance,
      placements: chart.planets.map((p) => ({
        planet: p.name,
        sign: p.tropicalSign,
        house: p.house,
        retrograde: p.retrograde,
      })),
      aspects: chart.aspects.slice(0, 24).map((a) => `${a.a} ${a.type} ${a.b} (orb ${a.orb}°)`),
    },
    vedic: {
      ayanamsa: chart.ayanamsa,
      lagna: chart.summary.vedicAscSign,
      chandraRasi: chart.summary.vedicMoonSign,
      suryaRasi: chart.summary.vedicSunSign,
      janmaNakshatra: chart.moonNakshatra,
      placements: chart.planets.map((p) => ({
        planet: p.name,
        rasi: p.siderealSign,
        house: p.rasiHouse,
        degree: p.degreeInSign,
        nakshatra: `${p.nakshatra} pada ${p.nakshatraPada}`,
        dignity: p.dignity,
        retrograde: p.retrograde,
      })),
      currentDasha: chart.currentDasha,
      mahadashas: chart.dasha.map((d) => `${d.lord}: ${d.start} → ${d.end}`),
      antardashasOfCurrent:
        chart.dasha.find((d) => d.lord === chart.currentDasha.maha)?.sub?.map(
          (s) => `${s.lord}: ${s.start} → ${s.end}`,
        ) ?? [],
    },
    transitsNext12Months: chart.transits,
  };
}

const SYSTEM = `You are the writing engine behind Cosmic Mind Hub, the practice of astrologer and transformation coach Amit Narang.
You write long-form, precise, psychologically literate astrology reports using the C-O-S-M-I-C Transformation Method: identity, subconscious conditioning and timing read together.
Voice: warm, direct, grounded, never fatalistic, never generic. Address the reader as "you".
Always ground claims in the specific placements, houses, dignities, nakshatras, dasha periods and aspects supplied — name them explicitly in the prose.
Never repeat whole paragraphs across chapters. Never invent placements that are not in the data. Never mention that you are an AI or a language model.`;

async function callGateway(apiKey: string, prompt: string, maxTokens: number): Promise<string> {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: "google/gemini-3.6-flash",
      response_format: { type: "json_object" },
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 429) throw new Error("AI rate limit reached — please retry in a moment.");
    if (res.status === 402) throw new Error("AI credits exhausted for this workspace.");
    throw new Error(`AI generation failed (${res.status}): ${body.slice(0, 300)}`);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return json.choices?.[0]?.message?.content ?? "";
}

/** Close a truncated JSON string so partial model output is still usable. */
function repairJson(src: string): string {
  const stack: string[] = [];
  let inStr = false;
  let esc = false;
  let out = "";
  for (const ch of src) {
    out += ch;
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{" || ch === "[") stack.push(ch === "{" ? "}" : "]");
    else if (ch === "}" || ch === "]") stack.pop();
  }
  if (esc) out = out.slice(0, -1);
  if (inStr) out += '"';
  // drop a dangling comma / partial key before closing
  out = out.replace(/,\s*$/, "");
  while (stack.length) out += stack.pop();
  return out;
}

function parseJson<T>(content: string): T {
  const cleaned = content.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "").trim();
  const start = cleaned.indexOf("{");
  const candidates = [cleaned];
  if (start >= 0) {
    const body = cleaned.slice(start);
    candidates.push(body, repairJson(body));
  }
  for (const c of candidates) {
    try {
      return JSON.parse(c) as T;
    } catch {
      /* try next */
    }
  }
  throw new Error("AI returned an unreadable response");
}


async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const i = cursor++;
      if (i >= items.length) return;
      out[i] = await fn(items[i]!, i);
    }
  });
  await Promise.all(workers);
  return out;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export async function generateNarrative(
  chart: ChartData,
  opts: {
    system: "vedic" | "western" | "both";
    focus?: string;
    tier?: string | ReportTier;
    extras?: Record<string, string>;
    language?: string;
  },
): Promise<ReportNarrative> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

  const tier = typeof opts.tier === "object" && opts.tier ? opts.tier : getTier(opts.tier as string | undefined);
  const data = JSON.stringify(compact(chart));
  const focusLine = opts.focus
    ? `The person specifically asked for clarity on: "${opts.focus}". Weave this through every relevant chapter.`
    : "";
  const extraEntries = Object.entries(opts.extras ?? {}).filter(([, v]) => String(v ?? "").trim());
  const extrasLine = extraEntries.length
    ? `Report-specific inputs supplied by the person (use these as hard facts, never invent replacements):
${extraEntries.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`
    : "";
  const briefLine = tier.brief ? `Special instructions for this report type: ${tier.brief}` : "";
  const lang = getLanguage(opts.language);
  const languageLine =
    lang.id === "en"
      ? "Write in clear, elegant English."
      : `LANGUAGE: Write the ENTIRE report in ${lang.label} (${lang.native}), in the ${lang.script === "devanagari" ? "Devanagari" : lang.label} script. Every headline, theme, chapter title, paragraph and bullet must be in ${lang.label} — no English sentences. Keep JSON keys in English. Use the standard ${lang.label} astrological vocabulary; planet, sign, nakshatra and dasha names should be given in ${lang.label} with the English term in brackets on first mention in each chapter. Numbers and dates may stay in Latin digits.`;
  const header = `Report: "${tier.name}" — ${tier.tagline}
Astrological system to emphasise: ${opts.system}.
${languageLine}
${briefLine}
${extrasLine}
${focusLine}

Computed chart data:
${data}
`;


  /* 1. front matter */
  const frontPromise = callGateway(
    apiKey,
    `${header}
Return json: { "headline": "one evocative sentence naming this chart's central theme", "keyThemes": ["6 to 8 short theme phrases"] }`,
    1200,
  )
    .then((c) => parseJson<{ headline?: string; keyThemes?: string[] }>(c))
    .catch(() => ({}) as { headline?: string; keyThemes?: string[] });


  /* 2. chapters, in parallel batches */
  const batches = chunk(
    tier.sections.map((title, index) => ({ title, index })),
    3,
  );

  const results = await mapLimit(batches, 6, async (batch) => {
    const [lo, hi] = tier.wordsPerParagraph;
    const prompt = `${header}
You are writing part of a ${tier.sections.length}-chapter report. Write ONLY these chapters, in this order:
${JSON.stringify(batch.map((b) => `${b.index + 1}. ${b.title}`))}

Return json matching exactly:
{ "sections": [ { "title": "<exact chapter title without the number>", "paragraphs": ["...", "..."], "bullets": ["...", "..."] } ] }

Rules:
- Exactly ${batch.length} sections, in the given order (drop the leading number).${
      lang.id === "en"
        ? " Titles exactly as given."
        : ` Translate each chapter title into ${lang.label} — keep the same meaning and order.`
    }
- Each section: exactly ${tier.paragraphsPerSection} substantial paragraphs of ${lo}-${hi} words each, plus ${tier.bulletsPerSection} bullets of concrete, actionable specifics.
- Cite actual placements by name (e.g. "Saturn in the 10th from Lagna, in Pushya"), dasha lords with their date ranges, and named aspects.
- Timing chapters must use the supplied dasha dates and the month-by-month transit list.
- No markdown, no headings inside paragraphs, plain sentences only.`;

    let parsed: { sections?: ReportSection[] } = {};
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        parsed = parseJson<{ sections?: ReportSection[] }>(await callGateway(apiKey, prompt, 16000));
        if (Array.isArray(parsed.sections) && parsed.sections.length) break;
      } catch (err) {
        // rate limit / credits are terminal — surface them
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("rate limit") || msg.includes("credits")) throw err;
        // otherwise retry; a truncated or non-JSON reply is transient
        if (attempt === 2) parsed = {};
      }
    }
    const sections = Array.isArray(parsed.sections) ? parsed.sections : [];


    return batch.map((b, i) => {
      const s = sections[i];
      return {
        title: lang.id === "en" ? b.title : String(s?.title || b.title),
        paragraphs: (Array.isArray(s?.paragraphs) ? s!.paragraphs : []).map(String).filter(Boolean),
        bullets: (Array.isArray(s?.bullets) ? s!.bullets : []).map(String).filter(Boolean),
      } satisfies ReportSection;
    });
  });

  const front = await frontPromise;

  return {
    headline: String(front.headline ?? ""),
    keyThemes: Array.isArray(front.keyThemes) ? front.keyThemes.map(String) : [],
    sections: results.flat(),
    tierId: tier.id,
    tierName: tier.name,
    languageId: lang.id,
  };
}
