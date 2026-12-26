/**
 * Small checks shared by the API routes. The limits live in memory, per
 * server instance: they slow abuse down, they do not stop it.
 */

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function visitorOf(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/** Returns a function that says whether this visitor has gone over the limit. */
export function createLimiter(max: number, windowMs: number) {
  const seen = new Map<string, number[]>();

  return function isOverLimit(visitor: string): boolean {
    const now = Date.now();
    for (const [key, times] of seen) {
      if (times.every((time) => now - time >= windowMs)) seen.delete(key);
    }
    const times = (seen.get(visitor) ?? []).filter((time) => now - time < windowMs);
    if (times.length >= max) return true;
    seen.set(visitor, [...times, now]);
    return false;
  };
}
