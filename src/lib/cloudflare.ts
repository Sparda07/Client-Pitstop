// The ONE place that touches the Cloudflare runtime. Everything else asks this file for bindings.
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getEnv(): Promise<CloudflareEnv> {
  return (await getCloudflareContext({ async: true })).env;
}
