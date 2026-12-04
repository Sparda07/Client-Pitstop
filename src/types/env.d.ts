// Cloudflare bindings available through getEnv(). Keep in sync with wrangler.jsonc.
import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

declare global {
  interface CloudflareEnv {
    /** Cloudflare D1 database (products, orders, suppliers…) */
    DB: D1Database;
    /** R2 bucket with product photos, served at /img/<key> */
    PHOTOS: R2Bucket;
    /** Admin logins, "name:password,name2:password2" (secret) */
    USERS: string;
  }
}

export {};
