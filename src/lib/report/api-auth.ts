/**
 * Shared-key auth + rate limiting for the public report API.
 * The key lives only in the server env (REPORT_API_KEY) — never in the bundle.
 */

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
  "Access-Control-Max-Age": "86400",
};

export const jsonError = (status: number, message: string, extra?: unknown, headers?: Record<string, string>) =>
  new Response(JSON.stringify({ error: message, details: extra ?? null }), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS, ...(headers ?? {}) },
  });

/** Constant-time string compare (no node:crypto dependency at module scope). */
function safeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function extractKey(request: Request): string {
  const auth = request.headers.get("authorization") ?? "";
  if (/^bearer\s+/i.test(auth)) return auth.replace(/^bearer\s+/i, "").trim();
  return (request.headers.get("x-api-key") ?? "").trim();
}

/** Returns null when authorised, or a ready-to-return error Response. */
export function requireApiKey(request: Request): Response | null {
  const expected = process.env["REPORT_API_KEY"];
  if (!expected) {
    return jsonError(500, "Report API key is not configured on the server");
  }
  const provided = extractKey(request);
  if (!provided) {
    return jsonError(401, "Missing API key. Send 'Authorization: Bearer <key>' or 'x-api-key: <key>'.");
  }
  if (!safeEqual(provided, expected)) {
    return jsonError(401, "Invalid API key");
  }
  return null;
}

/* --------------------------------------------------------- rate limiting */

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;
const buckets = new Map<string, number[]>();

export function rateLimit(request: Request): Response | null {
  const key = extractKey(request) || request.headers.get("cf-connecting-ip") || "anonymous";
  const id = key.slice(0, 12);
  const now = Date.now();
  const hits = (buckets.get(id) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - hits[0]!)) / 1000);
    return jsonError(
      429,
      `Rate limit exceeded — max ${MAX_REQUESTS} requests per minute. Retry in ${retryAfter}s.`,
      null,
      { "Retry-After": String(retryAfter) },
    );
  }
  hits.push(now);
  buckets.set(id, hits);
  return null;
}
