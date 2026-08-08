/**
 * Shared request pipeline for the public report API.
 * Client-safe module scope: heavy/server-only pieces are dynamically imported
 * inside the handler.
 */
import { z } from "zod";
import { computeChart, geocodePlace } from "@/lib/astro/engine";
import { DEFAULT_TIER_ID, getTier } from "@/lib/report/tiers";
import { CORS_HEADERS, jsonError } from "@/lib/report/api-auth";
import { DEFAULT_LANGUAGE_ID, LANGUAGE_IDS, getLanguage } from "@/lib/report/languages";

export const ReportBody = z.object({
  name: z.string().trim().min(1).max(80),
  gender: z.string().trim().max(30).optional().default("Not specified"),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dob must be YYYY-MM-DD"),
  tob: z.string().regex(/^\d{2}:\d{2}$/, "tob must be HH:MM (24h)"),
  place: z.string().trim().min(2).max(120),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  tz: z.string().trim().max(60).optional(),
  system: z.enum(["vedic", "western", "both"]).optional().default("both"),
  tier: z.string().trim().max(40).optional().default(DEFAULT_TIER_ID),
  focus: z.string().trim().max(400).optional(),
  extras: z.record(z.string(), z.string().max(400)).optional(),
  language: z.enum(LANGUAGE_IDS).optional().default(DEFAULT_LANGUAGE_ID),
  format: z.enum(["pdf", "html", "json"]).optional().default("pdf"),
});

/** Runs validation → chart → narrative → render. `forcedTier` comes from the URL path. */
export async function handleReportRequest(request: Request, forcedTier?: string): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError(400, "Request body must be valid JSON");
  }

  const parsed = ReportBody.safeParse(raw);
  if (!parsed.success) {
    return jsonError(400, "Invalid request", parsed.error.flatten().fieldErrors);
  }
  const input = parsed.data;
  const tierId = forcedTier ?? input.tier;
  const tier = getTier(tierId);
  const language = getLanguage(input.language);
  if (tier.id !== tierId) {
    return jsonError(404, `Unknown report '${tierId}'. Call GET /api/public/reports for the catalogue.`);
  }

  try {
    let { lat, lon, tz } = input;
    let place = input.place;
    if (lat === undefined || lon === undefined || !tz) {
      const geo = await geocodePlace(input.place);
      lat = lat ?? geo.lat;
      lon = lon ?? geo.lon;
      tz = tz || geo.tz;
      place = geo.label;
    }

    const chart = computeChart({
      name: input.name,
      gender: input.gender,
      dob: input.dob,
      tob: input.tob,
      place,
      lat,
      lon,
      tz,
    });

    const { generateNarrative } = await import("@/lib/report/narrative.server");
    const narrative = await generateNarrative(chart, {
      system: input.system,
      tier,
      ...(input.focus ? { focus: input.focus } : {}),
      ...(input.extras ? { extras: input.extras } : {}),
      language: input.language,
    });

    const slug =
      input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "report";

    if (input.format === "json") {
      return new Response(
        JSON.stringify(
          {
            tier: { id: tier.id, name: tier.name },
            language: { id: language.id, label: language.label },
            chart,
            narrative,
          },
          null,
          2,
        ),
        { headers: { "Content-Type": "application/json", ...CORS_HEADERS } },
      );
    }

    const { renderReportHtml } = await import("@/lib/report/html.server");
    if (input.format === "html") {
      return new Response(renderReportHtml(chart, narrative, language.id), {
        headers: { "Content-Type": "text/html; charset=utf-8", ...CORS_HEADERS },
      });
    }

    const { renderReportPdf } = await import("@/lib/report/pdf.server");
    const bytes = await renderReportPdf(chart, narrative, tier, language.id);
    return new Response(bytes as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="cosmic-mind-hub-${tier.id}-${language.id}-${slug}.pdf"`,
        ...CORS_HEADERS,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Report generation failed";
    return jsonError(message.includes("rate limit") ? 429 : 500, message);
  }
}
