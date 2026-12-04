// The ONE place that touches Cloudflare. (If you ever move to vinext, only this file changes.)
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getEnv() {
  return (await getCloudflareContext({ async: true })).env;
}
