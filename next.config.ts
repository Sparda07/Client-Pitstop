import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings (R2, D1) locally. Only in development: a production
// server outside Cloudflare (e.g. Vercel, `next start`) runs without them.
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The older site used /product/<id>; product pages now live under /products/<id>.
      { source: "/product/:id", destination: "/products/:id", permanent: true },
    ];
  },
};

export default nextConfig;
