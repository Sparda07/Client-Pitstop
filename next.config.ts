import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings (R2, D1) locally. Only in development: a production
// server outside Cloudflare (e.g. Vercel, `next start`) runs without them.
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();

// Files in public/ (photos, logo, fonts). Browsers and the CDN keep them for a day and refresh them in the background
// for a week, so repeat visits don't download them again. A day (not a year) because a photo may be replaced under
// the same name (see the note at the top of src/config/site.ts). Next's own /_next/static files are cached for a year.
const STATIC_CACHE = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

const nextConfig: NextConfig = {
  // Keep postgres.js out of the Next.js bundle, so the Cloudflare build (OpenNext) picks its `workerd` version
  // (Cloudflare sockets). Bundled, the Node.js version is used, and its TLS options crash on Workers (error 1101).
  serverExternalPackages: ["postgres"],
  async headers() {
    return ["/images/:path*", "/fonts/:path*", "/logo.png"].map((source) => ({ source, headers: STATIC_CACHE }));
  },
  async redirects() {
    return [
      // The older site used /product/<id>; product pages now live under /products/<id>.
      { source: "/product/:id", destination: "/products/:id", permanent: true },
    ];
  },
};

export default nextConfig;
