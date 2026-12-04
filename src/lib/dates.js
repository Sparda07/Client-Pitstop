const OFF = 6 * 3600 * 1000; // Dhaka = UTC+6
export const toDhaka = (s) => new Date(new Date(String(s).replace(" ", "T") + "Z").getTime() + OFF);

// Start of a reporting range, in Dhaka time. Returns { fromUtc, fromDate } (both undefined = all time).
export function rangeBounds(range) {
  const n = new Date(Date.now() + OFF), y = n.getUTCFullYear(), m = n.getUTCMonth(), d = n.getUTCDate();
  const start = { today: Date.UTC(y, m, d), "7d": Date.UTC(y, m, d - 6), "30d": Date.UTC(y, m, d - 29), month: Date.UTC(y, m, 1), year: Date.UTC(y, 0, 1) }[range];
  if (start == null) return {};
  return { fromDate: new Date(start).toISOString().slice(0, 10), fromUtc: new Date(start - OFF).toISOString().slice(0, 19).replace("T", " ") };
}
export const todayDhaka = () => new Date(Date.now() + OFF).toISOString().slice(0, 10);
