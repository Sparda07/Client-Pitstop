// The ONE place that touches the Cloudflare runtime. Everything else asks this file for bindings.
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The current request's context ({ env, ctx, cf }). A new object for every request in production. */
export async function getContext() {
  return getCloudflareContext({ async: true });
}

export async function getEnv(): Promise<CloudflareEnv> {
  return (await getContext()).env;
}
