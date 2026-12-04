import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings (D1, R2, secrets) locally.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {};

export default nextConfig;
