import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings (R2, settings from .env) locally.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {};

export default nextConfig;
