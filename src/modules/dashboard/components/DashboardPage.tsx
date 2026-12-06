"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DatePicker } from "@/components/DatePicker";
import { Icon, type IconName } from "@/components/admin/icons";
import { formatLong } from "@/lib/calendar";
import { todayDhaka } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import type { Intent } from "@/modules/admin/intents";
import type { SectionKey } from "@/modules/admin/sections";
import { firstName, greeting } from "../greeting";
import { PRESETS, rangeFor, type Preset } from "../range";
import type { Dashboard, Kpi } from "../types";
import { MoneyStrip, NeedsAttention, QuickActions, RecentOrders, StatusBar, TopProducts, UpcomingBookings } from "./Lists";
import { SalesChart } from "./SalesChart";
import { Card, CountUp, Delta, Skeleton, Sparkline, item, stagger } from "./widgets";

interface Props {
  go: (key: SectionKey, intent?: Intent) => void;
  toast: Toast;
  /** an order was confirmed here: the shell reloads orders and stock */
  onOrdersChanged: () => void;
  /** the logged-in person's name, for "Good morning, Rana" */
  name: string;
}

const chip = "cursor-pointer rounded-full border px-3.5 py-[.42rem] font-sans text-[.82rem] font-medium transition-colors";

/** The admin home: how the shop is doing and what needs doing, for a chosen period. */
export function DashboardPage({ go, toast, onOrdersChanged, name }: Props) {
  const today = todayDhaka();
  const [preset, setPreset] = useState<Preset | "custom">("30d");
  const [custom, setCustom] = useState(rangeFor("30d", today));
  const range = preset === "custom" ? custom : rangeFor(preset, today);
  // the last answer for this period shows at once (returning to the dashboard) while it reloads
  const [d, setD] = useState<Dashboard | null>(() => peek<Dashboard>(`/dashboard?from=${range.from}&to=${range.to}`) ?? null);
  const [loading, setLoading] = useState(true);

  const seq = useRef(0);
  const load = useCallback(async () => {
    const mine = ++seq.current; // a slower answer for an older period must not overwrite a newer one
    setLoading(true);
    try {
      const data = await api<Dashboard>(`/dashboard?from=${range.from}&to=${range.to}`);
      if (mine === seq.current) setD(data);
    } catch (e) {
      if (mine === seq.current) toast(errorText(e), true);
    }
    if (mine === seq.current) setLoading(false);
  }, [range.from, range.to, toast]);
  useEffect(() => {
    load();
  }, [load]);

  const kpis: [string, IconName, Kpi, (n: number) => string, string][] | null = d && [
    ["Sales", "money", d.kpis.sales, taka, "#fdbe0a"],
    ["Orders", "orders", d.kpis.orders, (n) => String(n), "#fdbe0a"],
    ["Net profit", "overview", d.kpis.profit, taka, d.kpis.profit.value >= 0 ? "#3ecf8e" : "#e8262b"],
    ["Avg. order", "products", d.kpis.avgOrder, taka, "#fdbe0a"],
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {/* greeting + period */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[.85rem] text-muted">{formatLong(today)}</p>
          <p className="text-[1.5rem] font-semibold tracking-[-.01em]">{greeting(new Date().getHours(), firstName(name))} 👋</p>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Period">
          {PRESETS.map(([k, label]) => (
            <button
              key={k}
              aria-pressed={preset === k}
              onClick={() => setPreset(k)}
              className={`${chip} ${preset === k ? "border-brand bg-brand text-black" : "border-line bg-panel text-soft hover:border-white/25 hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
          <button
            aria-pressed={preset === "custom"}
            onClick={() => setPreset("custom")}
            className={`${chip} flex items-center gap-1.5 ${preset === "custom" ? "border-brand bg-brand text-black" : "border-line bg-panel text-soft hover:border-white/25 hover:text-ink"}`}
          >
            <Icon name="bookings" className="h-[15px] w-[15px]" /> Custom
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {preset === "custom" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="-mt-1">
            <div className="flex flex-wrap items-end gap-3 rounded-[16px] border border-line bg-panel p-4">
              <label className="w-[230px] max-[560px]:w-full">
                From
                <DatePicker variant="admin" required value={custom.from} max={custom.to} onChange={(from) => setCustom({ ...custom, from })} />
              </label>
              <label className="w-[230px] max-[560px]:w-full">
                To
                <DatePicker variant="admin" required value={custom.to} min={custom.from} max={today} onChange={(to) => setCustom({ ...custom, to })} />
              </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!d || !kpis ? (
        <DashboardSkeleton />
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className={`grid grid-cols-[minmax(0,1fr)] gap-5 transition-opacity duration-300 ${loading ? "opacity-60" : ""}`}>
          {/* KPI cards */}
          <div className="grid grid-cols-4 gap-4 max-[1100px]:grid-cols-2 max-[420px]:gap-3">
            {kpis.map(([label, icon, k, fmt, color]) => (
              <motion.div
                key={label}
                variants={item}
                whileHover={{ y: -3 }}
                className="group relative grid min-w-0 gap-1 overflow-hidden rounded-[18px] border border-line bg-panel p-5 transition-colors hover:border-white/[.14] max-[560px]:p-4"
              >
                <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full opacity-0 blur-[40px] transition-opacity duration-500 group-hover:opacity-100" style={{ background: color + "33" }} />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[.82rem] text-muted">{label}</span>
                  <span className="grid h-8 w-8 place-items-center rounded-[10px]" style={{ background: color + "1f", color }}>
                    <Icon name={icon} className="h-[17px] w-[17px]" />
                  </span>
                </div>
                <b className="truncate text-[1.75rem] leading-[1.15] font-semibold tracking-[-.02em] max-[560px]:text-[1.35rem]">
                  <CountUp value={k.value} format={fmt} />
                </b>
                <div className="flex min-h-[1.3rem] items-center gap-2">
                  <Delta value={k.value} prev={k.prev} />
                  <span className="text-[.72rem] text-muted">{k.prev === null ? "No earlier sales to compare" : "vs previous period"}</span>
                </div>
                <Sparkline values={k.series} color={color} />
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-5 max-[1100px]:grid-cols-1">
            <Card title={d.bucket === "week" ? "Sales by week" : "Sales by day"} icon="overview">
              <SalesChart points={d.chart} />
            </Card>
            <NeedsAttention d={d} go={go} toast={toast} onChanged={() => (onOrdersChanged(), load())} />
          </div>

          <div className="grid grid-cols-2 gap-5 max-[900px]:grid-cols-1">
            <StatusBar status={d.status} go={go} />
            <RecentOrders orders={d.recentOrders} go={go} />
          </div>

          <div className="grid grid-cols-3 gap-5 max-[1100px]:grid-cols-2 max-[700px]:grid-cols-1">
            <UpcomingBookings bookings={d.upcomingBookings} go={go} />
            <TopProducts rows={d.topProducts} />
            <div className="grid min-w-0 content-start gap-5">
              <MoneyStrip money={d.money} go={go} />
              <QuickActions go={go} />
            </div>
          </div>
          <Card className="!border-dashed !bg-transparent !p-4">
            <p className="text-[.8rem] text-muted">
              Sales and profit count confirmed, shipped and delivered orders; delivery charges are not included. Full tables are in{" "}
              <button onClick={() => go("reports")} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[.8rem] text-brand underline">
                Reports
              </button>
              .
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-5" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-4 gap-4 max-[1100px]:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[150px] !rounded-[18px]" />
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-5 max-[1100px]:grid-cols-1">
        <Skeleton className="h-[340px] !rounded-[18px]" />
        <Skeleton className="h-[340px] !rounded-[18px]" />
      </div>
    </div>
  );
}
