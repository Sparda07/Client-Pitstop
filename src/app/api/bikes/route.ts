import type { NextRequest } from "next/server";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { createBike, listBikes } from "@/modules/bikes/repository";
import { parseBikeInput } from "@/modules/bikes/validation";

// Public: bikes on the website. The admin passes ?all=1 to include hidden ones.
export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("all")) {
    const auth = await requireUser(req);
    if (auth.error) return auth.error;
    return json(await listBikes({ includeHidden: true }));
  }
  return json(await listBikes());
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = (await readJson(req)) ?? {};
  return handle(async () => json({ id: await createBike(parseBikeInput(b)) }));
}
