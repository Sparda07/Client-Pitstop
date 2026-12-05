// Font and logo bytes for the invoice. Fetched from the site's own public files, which works the
// same on Vercel and Cloudflare Workers (no file system needed), and kept in memory afterwards.
export interface InvoiceAssets {
  regular: Uint8Array;
  bold: Uint8Array;
  logo: Uint8Array | null;
}

// One entry per site address, so a request with a forged Host header can only affect its own
// invoice, never the files cached for the real site. Kept small: a site has one or two addresses.
const cache = new Map<string, Promise<InvoiceAssets>>();
const MAX_ORIGINS = 4;

async function get(origin: string, path: string): Promise<Uint8Array> {
  const res = await fetch(new URL(path, origin));
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}

export function loadInvoiceAssets(origin: string): Promise<InvoiceAssets> {
  let p = cache.get(origin);
  if (!p) {
    p = (async () => ({
      regular: await get(origin, "/fonts/HindSiliguri-Regular.ttf"),
      bold: await get(origin, "/fonts/HindSiliguri-SemiBold.ttf"),
      logo: await get(origin, "/logo.png").catch(() => null),
    }))();
    if (cache.size >= MAX_ORIGINS) cache.delete(cache.keys().next().value!);
    cache.set(origin, p);
    p.catch(() => cache.delete(origin)); // try again next time after a failure
  }
  return p;
}
