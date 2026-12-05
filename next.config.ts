import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings (R2, settings from .env) locally.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The older site used /product/<id>; product pages now live under /products/<id>.
      { source: "/product/:id", destination: "/products/:id", permanent: true },
    ];
  },
};

export default nextConfig;
