import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings (R2, secrets from .dev.vars) locally.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {};

export default nextConfig;
