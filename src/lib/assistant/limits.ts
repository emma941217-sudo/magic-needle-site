/**
 * Keeps the public assistant from being used to run up the API bill: a short-term limit per visitor and a daily cap for the whole site.
 * In memory, so per server process. With several servers, move the counters to a shared store (Redis) and also set a spend limit in the Claude Console.
 */
export function createLimiter({ perVisitor, windowMs, perDay }: { perVisitor: number; windowMs: number; perDay: number }) {
  const hits = new Map<string, number[]>();
  let day = '', used = 0;
  return (visitor: string, now = Date.now()): 'ok' | 'slow_down' | 'daily_limit' => {
    const today = new Date(now).toISOString().slice(0, 10);
    if (today !== day) { day = today; used = 0; hits.clear(); }
    if (used >= perDay) return 'daily_limit';
    const recent = (hits.get(visitor) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= perVisitor) { hits.set(visitor, recent); return 'slow_down'; }
    hits.set(visitor, [...recent, now]);
    used++;
    return 'ok';
  };
}
