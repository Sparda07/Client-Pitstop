// The ONE place that touches the Cloudflare runtime. Everything else asks this file for bindings.
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Context = { env: CloudflareEnv };

/**
 * Used when the site does not run on Cloudflare (e.g. on Vercel): there are no Cloudflare bindings
 * (no R2 photo bucket), and secrets come from normal environment variables (see pickSecret).
 * One shared object, so the database client is shared by all requests on that server.
 */
const NODE_CONTEXT: Context = { env: {} as CloudflareEnv };

/** The current request's context ({ env, … }). On Cloudflare a new object for every request. */
export async function getContext(): Promise<Context> {
  if (process.env.VERCEL) return NODE_CONTEXT; // Vercel never has Cloudflare bindings
  try {
    return await getCloudflareContext({ async: true });
  } catch {
    return NODE_CONTEXT;
  }
}

export async function getEnv(): Promise<CloudflareEnv> {
  return (await getContext()).env;
}

export type SecretName = "USERS" | "DATABASE_URL" | "RESEND_API_KEY" | "EMAIL_FROM" | "SHOP_EMAIL";

/**
 * A secret from the Cloudflare env (production: `wrangler secret put`), or else from `.env`.
 * `next dev` loads `.env` into process.env only; OpenNext does not copy it into the Cloudflare env.
 */
export function pickSecret(env: Partial<Record<SecretName, string>>, name: SecretName): string {
  return env[name] || process.env[name] || "";
}

/** Reads a secret for the current request (see pickSecret). */
export async function getSecret(name: SecretName): Promise<string> {
  return pickSecret(await getEnv(), name);
}
