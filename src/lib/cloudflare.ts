// The ONE place that touches the Cloudflare runtime. Everything else asks this file for bindings.
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The current request's context ({ env, ctx, cf }). A new object for every request in production. */
export async function getContext() {
  return getCloudflareContext({ async: true });
}

export async function getEnv(): Promise<CloudflareEnv> {
  return (await getContext()).env;
}

export type SecretName = "USERS" | "DATABASE_URL";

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
