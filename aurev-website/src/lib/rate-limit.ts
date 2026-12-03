const buckets = new Map<string, { count: number; expires: number }>();

export function rateLimited(request: Request, name: string, max = 15) {
  const now = Date.now();
  if (buckets.size > 1000) for (const [key, value] of buckets) if (value.expires < now) buckets.delete(key);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${name}:${ip}`;
  let record = buckets.get(key);
  if (!record || record.expires < now) { record = { count: 0, expires: now + 10 * 60 * 1000 }; buckets.set(key, record); }
  record.count++;
  return record.count > max;
}
