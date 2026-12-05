// Font and logo bytes for the invoice. Fetched from the site's own public files, which works the
// same on Vercel and Cloudflare Workers (no file system needed), and kept in memory afterwards.
export interface InvoiceAssets {
  regular: Uint8Array;
  bold: Uint8Array;
  logo: Uint8Array | null;
}

let cached: Promise<InvoiceAssets> | null = null;

async function get(origin: string, path: string): Promise<Uint8Array> {
  const res = await fetch(new URL(path, origin));
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}

export function loadInvoiceAssets(origin: string): Promise<InvoiceAssets> {
  cached ??= (async () => ({
    regular: await get(origin, "/fonts/HindSiliguri-Regular.ttf"),
    bold: await get(origin, "/fonts/HindSiliguri-SemiBold.ttf"),
    logo: await get(origin, "/logo.png").catch(() => null),
  }))();
  cached.catch(() => (cached = null)); // try again next time after a failure
  return cached;
}
