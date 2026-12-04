// Small helpers for API route handlers.

/** JSON response that is never cached. */
export const json = (data: unknown, status = 200): Response =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

/** 400 with `{ error }`. */
export const badRequest = (error: string): Response => json({ error }, 400);

/** Request body as JSON, or null when it is missing or not JSON. */
export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

/** Route params in Next.js 15 are a promise. */
export type IdParams = { params: Promise<{ id: string }> };
