import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/public-layout";
import { REPORT_LANGUAGES } from "@/lib/report/languages";
import { REPORT_TIERS, TIER_CATEGORIES } from "@/lib/report/tiers";
import { getReportApiKey } from "@/lib/api-key.functions";

export const Route = createFileRoute("/developers")({
  component: Developers,
  head: () => ({
    meta: [
      { title: "Report API & Keys | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "Developer documentation for the Cosmic Mind Hub report API: your API key, one endpoint per report, request and response formats, and a step-by-step integration guide.",
      },
      { property: "og:title", content: "Report API & Keys | Cosmic Mind Hub" },
      {
        property: "og:description",
        content: "Generate branded Vedic and Western astrology report PDFs from your own app over a simple JSON API.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded-full border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/60 transition hover:border-[hsl(var(--gold))] hover:text-[hsl(var(--gold))]"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

function Code({ label, code }: { label?: string; code: string }) {
  return (
    <div className="glass-card mt-3 overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--gold))]">{label ?? "Code"}</span>
        <Copy text={code} />
      </div>
      <pre className="overflow-auto px-4 py-3 text-[11px] leading-relaxed text-white/70">{code}</pre>
    </div>
  );
}

function Section({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-white/10 pt-10">
      {kicker && <p className="text-[10px] uppercase tracking-[0.28em] text-[hsl(var(--gold))]">{kicker}</p>}
      <h2 className="mt-2 font-serif text-2xl text-white sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/65">{children}</div>
    </section>
  );
}

function Developers() {
  const [origin, setOrigin] = useState("https://your-site.lovable.app");
  const [key, setKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  useEffect(() => setOrigin(window.location.origin), []);

  async function reveal() {
    setLoadingKey(true);
    setKeyError(null);
    try {
      const res = await getReportApiKey();
      if (res.key) setKey(res.key);
      else setKeyError(res.error ?? "Key unavailable");
    } catch {
      setKeyError("Could not load the key");
    } finally {
      setLoadingKey(false);
    }
  }

  const K = key ?? "$COSMIC_API_KEY";
  const long = REPORT_TIERS.filter((t) => t.minPages >= 100);

  const sampleBody = `{
  "name": "Amit Narang",
  "gender": "Male",
  "dob": "1988-06-14",
  "tob": "07:35",
  "place": "New Delhi, India",
  "system": "both",
  "language": "en",
  "focus": "Career direction and the next twelve months",
  "format": "pdf"
}`;

  const curlFirst = `curl -X POST "${origin}/api/public/reports/essence" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${K}" \\
  -d '${sampleBody.replace(/\n\s*/g, " ")}' \\
  --max-time 600 \\
  --output cosmic-report.pdf`;

  const nodeSample = `// Node 18+ — run this on YOUR server, never in the browser
const res = await fetch("${origin}/api/public/reports/essence", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: \`Bearer \${process.env.COSMIC_API_KEY}\`,
  },
  body: JSON.stringify({
    name: "Amit Narang",
    dob: "1988-06-14",
    tob: "07:35",
    place: "New Delhi, India",
    format: "pdf",
  }),
  signal: AbortSignal.timeout(600_000), // masterworks take minutes
});

if (!res.ok) {
  const { error } = await res.json();
  throw new Error(\`\${res.status}: \${error}\`);
}

const pdf = Buffer.from(await res.arrayBuffer());
await fs.promises.writeFile("report.pdf", pdf);`;

  const pythonSample = `import os, requests

res = requests.post(
    "${origin}/api/public/reports/essence",
    headers={"Authorization": f"Bearer {os.environ['COSMIC_API_KEY']}"},
    json={
        "name": "Amit Narang",
        "dob": "1988-06-14",
        "tob": "07:35",
        "place": "New Delhi, India",
        "format": "pdf",
    },
    timeout=600,  # masterworks take minutes
)
res.raise_for_status()
open("report.pdf", "wb").write(res.content)`;

  const phpSample = `<?php
$ch = curl_init("${origin}/api/public/reports/essence");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_TIMEOUT => 600,
  CURLOPT_HTTPHEADER => [
    "Content-Type: application/json",
    "Authorization: Bearer " . getenv("COSMIC_API_KEY"),
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "name" => "Amit Narang",
    "dob" => "1988-06-14",
    "tob" => "07:35",
    "place" => "New Delhi, India",
    "format" => "pdf",
  ]),
]);
$pdf = curl_exec($ch);
file_put_contents("report.pdf", $pdf);`;

  const extrasSample = `curl -X POST "${origin}/api/public/reports/kundli-matching" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${K}" \\
  -d '{
    "name": "Amit Narang",
    "dob": "1988-06-14",
    "tob": "07:35",
    "place": "New Delhi, India",
    "extras": {
      "Partner'"'"'s name": "Riya Sharma",
      "Partner'"'"'s date of birth": "1991-02-03",
      "Partner'"'"'s time of birth": "16:20",
      "Partner'"'"'s place of birth": "Jaipur, India"
    }
  }' --max-time 600 --output match.pdf`;

  const queueSample = `// Long reports: never block an HTTP request on them.
// 1. Your app enqueues a job and returns immediately.
await queue.add("cosmic-report", { userId, reportId: "masterwork", birth });

// 2. Your worker calls the API with a long timeout and stores the PDF.
const res = await fetch(\`\${BASE}/api/public/reports/masterwork\`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: \`Bearer \${KEY}\` },
  body: JSON.stringify(birth),
  signal: AbortSignal.timeout(900_000),
});
const buffer = Buffer.from(await res.arrayBuffer());
await storage.put(\`reports/\${userId}/masterwork.pdf\`, buffer);

// 3. Your UI polls your own job status and shows a progress state.`;

  const retrySample = `async function generateWithRetry(body, attempt = 0) {
  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
  if (res.ok) return res;

  // 400 and 401 are your fault — fix the request, do not retry.
  if (res.status === 400 || res.status === 401 || res.status === 404) {
    throw new Error((await res.json()).error);
  }
  // 429 and 5xx are transient — back off and retry, max 3 times.
  if (attempt < 3) {
    const wait = Number(res.headers.get("Retry-After") ?? 2 ** attempt) * 1000;
    await new Promise((r) => setTimeout(r, wait));
    return generateWithRetry(body, attempt + 1);
  }
  throw new Error(\`Giving up after \${attempt} retries\`);
}`;

  return (
    <PublicLayout>
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14">
        <p className="text-xs uppercase tracking-[0.3em] text-[hsl(var(--gold))]">Developers</p>
        <h1 className="mt-3 font-serif text-3xl text-white sm:text-5xl">Report API &amp; keys</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">
          Every Cosmic Mind Hub report is available over a simple JSON API — one endpoint per report, returning a
          fully branded PDF, HTML, or the raw chart and narrative as JSON. Integrate it into your own app in
          minutes.
        </p>

        <div className="mt-6 flex flex-wrap gap-2 text-[11px]">
          {[
            ["key", "Your key"],
            ["quickstart", "Quickstart"],
            ["guide", "Integration guide"],
            ["endpoints", "All endpoints"],
            ["schema", "Request & response"],
            ["errors", "Errors & limits"],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full border border-white/15 px-3 py-1.5 text-white/60 transition hover:border-[hsl(var(--gold))] hover:text-[hsl(var(--gold))]"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="mt-10 space-y-12">
          {/* ------------------------------------------------------- key */}
          <Section id="key" kicker="Step 1" title="Your API key">
            <p>
              One shared key authenticates every request. It is stored as a server secret and is never part of
              this site&apos;s source code. Treat it like a password: keep it on your server, put it in an
              environment variable, and never ship it inside a mobile app or browser bundle.
            </p>
            <div className="glass-card rounded-2xl p-4">
              {key ? (
                <div className="flex flex-wrap items-center gap-3">
                  <code className="break-all rounded-lg bg-black/30 px-3 py-2 text-[12px] text-[hsl(var(--gold))]">
                    {key}
                  </code>
                  <Copy text={key} />
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={reveal} disabled={loadingKey} className="rounded-full">
                    {loadingKey ? "Loading…" : "Reveal key"}
                  </Button>
                  <span className="text-xs text-white/45">The key is fetched on demand, not embedded in the page.</span>
                </div>
              )}
              {keyError && <p className="mt-3 text-xs text-red-300">{keyError}</p>}
            </div>
            <Code label="Store it as an env var" code={`export COSMIC_API_KEY="${K}"`} />
            <p>
              Send it on every request as <code className="text-[hsl(var(--gold))]">Authorization: Bearer &lt;key&gt;</code>{" "}
              or <code className="text-[hsl(var(--gold))]">x-api-key: &lt;key&gt;</code>.
            </p>
          </Section>

          {/* ------------------------------------------------ quickstart */}
          <Section id="quickstart" kicker="Step 2" title="Quickstart">
            <p>
              Base URL: <code className="text-[hsl(var(--gold))]">{origin}</code>. Start by listing what&apos;s
              available — the catalogue needs no key.
            </p>
            <Code label="Discover the reports" code={`curl "${origin}/api/public/reports"`} />
            <p>Then generate your first PDF. This writes <code>cosmic-report.pdf</code> to the current folder.</p>
            <Code label="Your first report" code={curlFirst} />
          </Section>

          {/* -------------------------------------------- how-to guide */}
          <Section id="guide" kicker="How to use these APIs" title="Integration guide">
            <h3 className="pt-2 font-serif text-lg text-white">1. Call it from your server, not the client</h3>
            <p>
              Every call costs generation credits, so the key must stay private. Put the key in your backend
              environment and expose your own thin endpoint to your app. If a browser can read the key, anyone can
              spend your credits.
            </p>

            <h3 className="pt-4 font-serif text-lg text-white">2. Pick a report and its endpoint</h3>
            <p>
              Each report has a stable id and its own URL:{" "}
              <code className="text-[hsl(var(--gold))]">POST /api/public/reports/&#123;report-id&#125;</code>. Fetch{" "}
              <code>/api/public/reports</code> once at build time to cache the list, required fields and page
              counts, or read them in the table below.
            </p>

            <h3 className="pt-4 font-serif text-lg text-white">3. Send the birth details</h3>
            <p>
              Only four fields are mandatory: <code>name</code>, <code>dob</code>, <code>tob</code> and{" "}
              <code>place</code>. The place is geocoded to latitude, longitude and timezone automatically — pass{" "}
              <code>lat</code>, <code>lon</code> and <code>tz</code> yourself if you already have accurate values
              and want to skip geocoding.
            </p>
            <Code label="Node / JavaScript" code={nodeSample} />
            <Code label="Python" code={pythonSample} />
            <Code label="PHP" code={phpSample} />

            <h3 className="pt-4 font-serif text-lg text-white">4. Choose the output language</h3>
            <p>
              Add <code>"language"</code> to the body and the entire report — headline, themes, chapter titles,
              prose and bullets — is written in that language. Supported values:
            </p>
            <ul className="ml-4 list-disc space-y-1.5">
              {REPORT_LANGUAGES.map((l) => (
                <li key={l.id}>
                  <code>{l.id}</code> — {l.label}
                  {l.id !== "en" ? ` (${l.native})` : ""}
                </li>
              ))}
            </ul>
            <p>
              Chart tables, planet degrees and dates stay in Latin digits so they remain machine-readable. For
              Indic scripts the PDF embeds a Noto typeface automatically; the <code>html</code> format loads the
              matching web font and gives the most refined typography if you plan to print from a browser.
            </p>
            <Code
              label="Hindi report as PDF"
              code={`curl -X POST "${origin}/api/public/reports/essence" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${K}" \\
  -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","language":"hi","format":"pdf"}' \\
  --max-time 600 --output report-hi.pdf`}
            />

            <h3 className="pt-4 font-serif text-lg text-white">5. Choose the right format</h3>
            <ul className="ml-4 list-disc space-y-1.5">
              <li>
                <strong className="text-white">pdf</strong> (default) — the finished branded document, ready to
                email, store or hand to the user. Response is <code>application/pdf</code> bytes.
              </li>
              <li>
                <strong className="text-white">html</strong> — the same report as a standalone HTML page you can
                embed in an iframe or restyle.
              </li>
              <li>
                <strong className="text-white">json</strong> — the computed chart (planets, houses, nakshatras,
                dashas, aspects, transits) plus the written narrative, so you can lay it out yourself.
              </li>
            </ul>
            <Code
              label="JSON response shape (trimmed)"
              code={`{
  "tier": { "id": "essence", "name": "Cosmic Essence Report" },
  "chart": {
    "input": { "name": "...", "dob": "...", "place": "..." },
    "summary": { "sunSign": "Gemini", "moonSign": "Pisces", "ascSign": "Cancer", "...": "..." },
    "planets": [ { "name": "Sun", "siderealSign": "Taurus", "house": 11, "nakshatra": "Rohini", "...": "..." } ],
    "aspects": [ { "a": "Sun", "b": "Saturn", "type": "square", "orb": 2.1 } ],
    "dasha": [ { "lord": "Venus", "start": "1988-06-14", "end": "2005-04-02", "sub": [ ... ] } ],
    "transits": [ ... ]
  },
  "narrative": {
    "headline": "...",
    "keyThemes": ["...", "..."],
    "sections": [ { "title": "Core Identity", "paragraphs": ["..."], "bullets": ["..."] } ]
  }
}`}
            />

            <h3 className="pt-4 font-serif text-lg text-white">6. Reports that need extra inputs</h3>
            <p>
              Some reports ask for more than birth details — a partner&apos;s chart, a vehicle number, candidate
              business names. Pass them in the <code>extras</code> object, using the exact labels listed for that
              report below. Anything you send in <code>extras</code> is treated as fact by the narrative engine.
            </p>
            <Code label="Kundli matching with partner details" code={extrasSample} />

            <h3 className="pt-4 font-serif text-lg text-white">7. Handle the long ones properly</h3>
            <p>
              Short reports return in roughly 30–90 seconds. The 100+ page masterworks take 3–6 minutes because
              they write tens of thousands of words. Do not call them from a synchronous web request: queue the
              job, run it in a worker with a 10–15 minute timeout, store the PDF, and show your user a progress
              state until it lands.
            </p>
            <Code label="Background job pattern" code={queueSample} />

            <h3 className="pt-4 font-serif text-lg text-white">8. Retry the right failures</h3>
            <p>
              <code>400</code>, <code>401</code> and <code>404</code> mean the request itself is wrong — fix it
              rather than resending. <code>429</code> and <code>5xx</code> are transient: back off and retry, and
              respect the <code>Retry-After</code> header.
            </p>
            <Code label="Retry with backoff" code={retrySample} />

            <h3 className="pt-4 font-serif text-lg text-white">9. Before you go live</h3>
            <ul className="ml-4 list-disc space-y-1.5">
              <li>Key stored in a server environment variable, never in client code or a repo.</li>
              <li>Client timeouts raised to at least 10 minutes for masterwork reports.</li>
              <li>Rate limit respected: 10 requests per minute per key.</li>
              <li>Generated PDFs cached or stored — regenerating costs the same as the first call.</li>
              <li>Astrological guidance shown with a clear disclaimer; it is not medical, legal or financial advice.</li>
            </ul>
          </Section>

          {/* --------------------------------------------- endpoints */}
          <Section id="endpoints" kicker="Reference" title="All endpoints">
            <p>
              {REPORT_TIERS.length} reports, each on its own endpoint. {long.length} of them are book-length
              volumes of 100+ pages.
            </p>
            {TIER_CATEGORIES.map((cat) => {
              const items = REPORT_TIERS.filter((t) => t.category === cat);
              if (!items.length) return null;
              return (
                <div key={cat} className="pt-4">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">{cat}</p>
                  <div className="mt-3 grid gap-3">
                    {items.map((t) => (
                      <div key={t.id} className="glass-card rounded-2xl p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-serif text-lg text-white">{t.name}</h3>
                          <span className="text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--gold))]">
                            {t.sections.length} chapters &middot; {t.approxPages}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-white/55">{t.tagline}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <code className="break-all rounded-lg bg-black/30 px-3 py-1.5 text-[11px] text-white/75">
                            POST /api/public/reports/{t.id}
                          </code>
                          <Copy
                            text={`curl -X POST "${origin}/api/public/reports/${t.id}" -H "Content-Type: application/json" -H "Authorization: Bearer ${K}" -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","format":"pdf"}' --max-time 900 --output ${t.id}.pdf`}
                          />
                        </div>
                        {!!t.extraFields?.length && (
                          <p className="mt-2 text-[11px] text-white/45">
                            <span className="text-[hsl(var(--gold))]">extras:</span>{" "}
                            {t.extraFields.map((f) => `"${f.label}"${f.required ? " (required)" : ""}`).join(", ")}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-white/35">
                          Typical latency: {t.minPages >= 100 ? "3–6 minutes" : "30–90 seconds"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </Section>

          {/* ------------------------------------------------ schema */}
          <Section id="schema" kicker="Reference" title="Request & response">
            <div className="glass-card overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                  <tr>
                    <th className="px-4 py-3">Field</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="text-white/65">
                  {[
                    ["name", "string", "Required. Printed on the cover."],
                    ["dob", "YYYY-MM-DD", "Required. Date of birth."],
                    ["tob", "HH:MM", "Required. 24h local time at the birthplace."],
                    ["place", "string", "Required. Geocoded to lat/lon/timezone."],
                    ["gender", "string", "Optional. Defaults to 'Not specified'."],
                    ["lat / lon", "number", "Optional. Overrides geocoding."],
                    ["tz", "IANA string", "Optional, e.g. Asia/Kolkata."],
                    ["system", "vedic | western | both", "Which tradition to emphasise. Default both."],
                    ["focus", "string", "Optional. What the person wants clarity on."],
                    ["extras", "object of strings", "Report-specific inputs. See each endpoint."],
                    ["language", "en | hi | mr | gu | ta | te | ml | kn", "Output language of the whole report. Default en."],
                    ["format", "pdf | html | json", "Default pdf."],
                  ].map(([f, t, n]) => (
                    <tr key={f} className="border-t border-white/10">
                      <td className="px-4 py-2.5 font-mono text-[hsl(var(--gold))]">{f}</td>
                      <td className="px-4 py-2.5">{t}</td>
                      <td className="px-4 py-2.5">{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="pt-2">
              A successful PDF response carries{" "}
              <code className="text-[hsl(var(--gold))]">Content-Type: application/pdf</code> and a{" "}
              <code>Content-Disposition</code> filename of the form{" "}
              <code>cosmic-mind-hub-&#123;report-id&#125;-&#123;name&#125;.pdf</code>. CORS is open, so browser
              tools can call it directly during development — but keep the key server-side in production.
            </p>
          </Section>

          {/* ------------------------------------------------ errors */}
          <Section id="errors" kicker="Reference" title="Errors & limits">
            <p>Every failure returns JSON in the same shape:</p>
            <Code
              label="Error body"
              code={`{ "error": "Invalid request", "details": { "dob": ["dob must be YYYY-MM-DD"] } }`}
            />
            <div className="glass-card overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                  <tr>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Meaning</th>
                    <th className="px-4 py-3">Retry?</th>
                  </tr>
                </thead>
                <tbody className="text-white/65">
                  {[
                    ["400", "Malformed JSON or a field failed validation.", "No — fix the request."],
                    ["401", "Missing or invalid API key.", "No — check your header."],
                    ["404", "Unknown report id in the URL.", "No — see the catalogue."],
                    ["429", "Rate limit (10/min per key) or upstream AI rate limit.", "Yes — honour Retry-After."],
                    ["500", "Generation failed unexpectedly.", "Yes — once, with backoff."],
                  ].map(([s, m, r]) => (
                    <tr key={s} className="border-t border-white/10">
                      <td className="px-4 py-2.5 font-mono text-[hsl(var(--gold))]">{s}</td>
                      <td className="px-4 py-2.5">{m}</td>
                      <td className="px-4 py-2.5">{r}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="pt-2">
              Rate limit: <strong className="text-white">10 requests per minute per key</strong>. Generation is
              expensive, so cache what you generate rather than repeating identical calls.
            </p>
          </Section>
        </div>
      </div>
    </PublicLayout>
  );
}
