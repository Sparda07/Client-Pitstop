/** First word of a name: "Rana Hossain" → "Rana". */
export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? "";

/** "Good morning, Rana" for the hour of the day (0–23). */
export function greeting(hour: number, name: string): string {
  const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return name ? `${part}, ${name}` : part;
}
