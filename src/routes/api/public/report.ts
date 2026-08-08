import { createFileRoute } from "@tanstack/react-router";
import { REPORT_TIERS, DEFAULT_TIER_ID } from "@/lib/report/tiers";
import { CORS_HEADERS, requireApiKey, rateLimit } from "@/lib/report/api-auth";
import { handleReportRequest } from "@/lib/report/handler";

export const Route = createFileRoute("/api/public/report")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        return new Response(
          JSON.stringify(
            {
              endpoint: "POST /api/public/report (legacy — pass `tier` in the body)",
              preferred: "POST /api/public/reports/{report-id}",
              catalogue: `${origin}/api/public/reports`,
              auth: "Authorization: Bearer <YOUR_API_KEY>",
              description:
                "Generates a Cosmic Mind Hub natal report (Vedic + Western) as PDF, HTML or JSON.",
              defaultReport: DEFAULT_TIER_ID,
              reports: REPORT_TIERS.map((t) => ({
                id: t.id,
                name: t.name,
                tagline: t.tagline,
                chapters: t.sections.length,
                pages: t.approxPages,
              })),
            },
            null,
            2,
          ),
          { headers: { "Content-Type": "application/json", ...CORS_HEADERS } },
        );
      },

      POST: async ({ request }) => {
        const unauthorized = requireApiKey(request);
        if (unauthorized) return unauthorized;
        const limited = rateLimit(request);
        if (limited) return limited;
        return handleReportRequest(request);
      },
    },
  },
});
