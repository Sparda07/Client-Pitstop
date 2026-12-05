// Cloudflare bindings available through getEnv(). Keep in sync with wrangler.jsonc.
import type { R2Bucket } from "@cloudflare/workers-types";

declare global {
  interface CloudflareEnv {
    /** Supabase Postgres, transaction pooler URL (port 6543) (secret) */
    DATABASE_URL: string;
    /** R2 bucket with product photos, served at /img/<key> */
    PHOTOS: R2Bucket;
    /** Admin logins, "name:password,name2:password2" (secret) */
    USERS: string;
    /** Resend API key for sending email (secret) */
    RESEND_API_KEY?: string;
    /** sender, e.g. "PitStop 1216 <orders@your-domain.com>" */
    EMAIL_FROM?: string;
    /** where shop alerts go; defaults to SITE.formEmail */
    SHOP_EMAIL?: string;
  }
}

export {};
