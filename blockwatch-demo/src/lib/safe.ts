/** Shared request guards and allowlists for API routes. */

const ALLOWED_EMAILS = new Set([
  "dan.strauss@seattle.gov",
  "rob.saka@seattle.gov",
  "eddie.lin@seattle.gov",
  "joy.hollingsworth@seattle.gov",
  "maritza.rivera@seattle.gov",
  "nilu.jenks@seattle.gov",
  "bob.kettle@seattle.gov",
  "bledraftEIS@soundtransit.org",
  "bledrafteis@soundtransit.org",
]);

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function clientKey(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous"
  );
}

/** Simple per-IP sliding window: max `limit` requests per `windowMs`. */
export function checkRateLimit(
  key: string,
  limit = 30,
  windowMs = 60_000
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true };
}

export async function readJsonBody<T>(
  req: Request,
  maxBytes = 32_768
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const raw = await req.text();
  if (raw.length > maxBytes) {
    return { ok: false, status: 413, error: "Request body too large" };
  }
  if (!raw.trim()) {
    return { ok: true, data: {} as T };
  }
  try {
    return { ok: true, data: JSON.parse(raw) as T };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON" };
  }
}

export function sanitizeHttpUrl(url: unknown): string | null {
  if (typeof url !== "string" || url.length > 2048) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function sanitizeEmail(email: unknown, fallback = "dan.strauss@seattle.gov"): string {
  if (typeof email !== "string") return fallback;
  const normalized = email.trim().toLowerCase();
  if (!ALLOWED_EMAILS.has(normalized)) return fallback;
  // Preserve canonical casing from allowlist entry when possible
  for (const allowed of ALLOWED_EMAILS) {
    if (allowed.toLowerCase() === normalized) return allowed;
  }
  return fallback;
}

export function clampString(value: unknown, max = 200, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, max);
}
