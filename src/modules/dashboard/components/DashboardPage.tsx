"use client";

import type { Toast } from "@/modules/admin/api-client";
import type { Intent } from "@/modules/admin/intents";
import type { SectionKey } from "@/modules/admin/sections";

export function DashboardPage(_: { go: (key: SectionKey, intent?: Intent) => void; toast: Toast; onOrdersChanged: () => void }) {
  return <p className="text-muted">Dashboard</p>;
}
