import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Lets `npm run dev` use Cloudflare bindings locally.
initOpenNextCloudflareForDev();

/** @type {import('next').NextConfig} */
export default {};
