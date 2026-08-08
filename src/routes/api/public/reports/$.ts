import { createFileRoute } from "@tanstack/react-router";
import { REPORT_TIERS, DEFAULT_TIER_ID } from "@/lib/report/tiers";
import { CORS_HEADERS, jsonError, requireApiKey, rateLimit } from "@/lib/report/api-auth";
import { handleReportRequest } from "@/lib/report/handler";
import { REPORT_LANGUAGES, DEFAULT_LANGUAGE_ID } from "@/lib/report/languages";

function catalogue(origin: string) {
  return {
    api: "Cosmic Mind Hub Report API",
    version: "1",
    baseUrl: origin,
    auth: "Authorization: Bearer <YOUR_API_KEY>  (or x-api-key: <YOUR_API_KEY>)",
    rateLimit: "10 requests per minute per key",
    catalogueEndpoint: `${origin}/api/public/reports`,
    legacyEndpoint: `${origin}/api/public/report  (POST, pass "tier" in the body)`,
    commonBody: {
      name: "string (required)",
      gender: "string (optional)",
      dob: "YYYY-MM-DD (required)",
      tob: "HH:MM 24h local birth time (required)",
      place: "string (required) — geocoded automatically",
      lat: "number (optional, overrides geocoding)",
      lon: "number (optional)",
      tz: "IANA timezone (optional)",
      system: "vedic | western | both (default both)",
      language: `${REPORT_LANGUAGES.map((l) => l.id).join(" | ")} (default ${DEFAULT_LANGUAGE_ID})`,
      focus: "string (optional) — what the person wants clarity on",
      extras: "object of string values — report-specific inputs, see each report",
      format: "pdf | html | json (default pdf)",
    },
    languages: REPORT_LANGUAGES.map((l) => ({ id: l.id, label: l.label, native: l.native })),
    defaultReport: DEFAULT_TIER_ID,
    reports: REPORT_TIERS.map((t) => ({
      id: t.id,
      name: t.name,
      tagline: t.tagline,
      category: t.category,
      chapters: t.sections.length,
      pages: t.approxPages,
      endpoint: `POST ${origin}/api/public/reports/${t.id}`,
      extras: (t.extraFields ?? []).map((f) => ({
        key: f.id,
        label: f.label,
        required: Boolean(f.required),
        type: f.type ?? "text",
      })),
      typicalLatency: t.minPages >= 100 ? "3-6 minutes" : "30-90 seconds",
    })),
  };
}

export const Route = createFileRoute("/api/public/reports/$")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      GET: async ({ request, params }) => {
        const origin = new URL(request.url).origin;
        const id = (params._splat ?? "").replace(/^\/+|\/+$/g, "");
        if (!id) {
          return new Response(JSON.stringify(catalogue(origin), null, 2), {
            headers: { "Content-Type": "application/json", ...CORS_HEADERS },
          });
        }
        const tier = REPORT_TIERS.find((t) => t.id === id);
        if (!tier) return jsonError(404, `Unknown report '${id}'`);
        const entry = catalogue(origin).reports.find((r) => r.id === id);
        return new Response(JSON.stringify(entry, null, 2), {
          headers: { "Content-Type": "application/json", ...CORS_HEADERS },
        });
      },

      POST: async ({ request, params }) => {
        const unauthorized = requireApiKey(request);
        if (unauthorized) return unauthorized;
        const limited = rateLimit(request);
        if (limited) return limited;

        const id = (params._splat ?? "").replace(/^\/+|\/+$/g, "");
        if (!id) {
          return jsonError(400, "Specify a report: POST /api/public/reports/{report-id}");
        }
        return handleReportRequest(request, id);
      },
    },
  },
});
