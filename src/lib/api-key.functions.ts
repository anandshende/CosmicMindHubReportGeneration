import { createServerFn } from "@tanstack/react-start";

/** Reveals the shared report API key. Read from the server env at call time. */
export const getReportApiKey = createServerFn({ method: "POST" }).handler(async () => {
  const key = process.env["REPORT_API_KEY"];
  if (!key) return { key: null as string | null, error: "REPORT_API_KEY is not configured" };
  return { key, error: null as string | null };
});
