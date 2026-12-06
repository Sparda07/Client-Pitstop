"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/admin/icons";
import { adminStock } from "@/lib/format";
import { BikesTab } from "@/modules/bikes/components/BikesTab";
import type { UsedBike } from "@/modules/bikes/types";
import { BookingsSection } from "@/modules/bookings/components/BookingsSection";
import type { Booking } from "@/modules/bookings/types";
import { CustomersTab } from "@/modules/customers/components/CustomersTab";
import { DashboardPage } from "@/modules/dashboard/components/DashboardPage";
import { OrdersTab } from "@/modules/orders/components/OrdersTab";
import type { Order } from "@/modules/orders/types";
import { ReportsSection } from "@/modules/overview/components/ReportsSection";
import { ProductsTab } from "@/modules/products/components/ProductsTab";
import type { AdminProduct } from "@/modules/products/types";
import { SettingsTab } from "@/modules/settings/components/SettingsTab";
import { ProfileSection } from "@/modules/staff/components/ProfileSection";
import { TeamSection } from "@/modules/staff/components/TeamSection";
import type { Me } from "@/modules/staff/types";
import { SuppliersTab } from "@/modules/suppliers/components/SuppliersTab";
import { ListSkeleton } from "@/components/admin/Skeleton";
import { api, clearApiCache, errorText, LOGOUT_EVENT, type Toast } from "./api-client";
import { BottomNav } from "./components/BottomNav";
import { LoginForm } from "./components/LoginForm";
import { NewMenu } from "./components/NewMenu";
import { SearchBox } from "./components/SearchBox";
import { Sidebar, type Badges } from "./components/Sidebar";
import { Toasts, type ToastItem } from "./components/Toasts";
import type { Intent } from "./intents";
import { pathOf, SECTIONS, sectionFromPath, sectionsFor, type SectionKey } from "./sections";

const COLLAPSE_KEY = "admin.sidebar";

/**
 * The whole /admin app: login, then a sidebar app. Each section has its own URL (/admin/orders …);
 * switching uses history.pushState so loaded data stays. Orders and bookings refresh every 30 seconds.
 */
export function AdminApp() {
  const pathname = usePathname();
  const [user, setUser] = useState<Me | null | undefined>(undefined); // undefined = checking, null = logged out
  const asked = sectionFromPath(pathname);
  // Team is for super admins; anyone else who opens /admin/team sees the dashboard
  const section: SectionKey = user && !sectionsFor(user.role).some((s) => s.key === asked) ? "dashboard" : asked;
  const [items, setItems] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bikes, setBikes] = useState<UsedBike[]>([]);
  const [intent, setIntent] = useState<{ section: SectionKey; intent: Intent } | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  /** first load done: until then the lists show a skeleton instead of "No orders yet" */
  const [ready, setReady] = useState({ products: false, orders: false });
  const nextId = useRef(0);

  const toast: Toast = useCallback((text, isError) => {
    const id = ++nextId.current;
    setToasts((t) => [...t, { id, text, isError }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const loadProducts = useCallback(async () => {
    try {
      setItems(await api<AdminProduct[]>("/products?full=1"));
      setReady((r) => (r.products ? r : { ...r, products: true }));
    } catch (e) {
      toast(errorText(e), true);
    }
  }, [toast]);
  const loadOrders = useCallback(
    async (quiet?: boolean) => {
      try {
        // two separate requests, so they can run at the same time
        const [o, b] = await Promise.all([api<Order[]>("/orders"), api<Booking[]>("/bookings")]);
        setOrders(o);
        setBookings(b);
        setReady((r) => (r.orders ? r : { ...r, orders: true }));
      } catch (e) {
        if (!quiet) toast(errorText(e), true);
      }
    },
    [toast],
  );

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    api<Me>("/me")
      .then(setUser)
      .catch(() => setUser(null));
  }, []);
  useEffect(() => {
    const f = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, f);
    return () => window.removeEventListener(LOGOUT_EVENT, f);
  }, []);
  const loggedIn = !!user;
  useEffect(() => {
    if (!loggedIn) return;
    loadProducts();
    loadOrders(true);
    api<UsedBike[]>("/bikes?all=1")
      .then(setBikes)
      .catch(() => {});
    // New orders and bookings: every 30 seconds while the tab is visible, and straight away when you come back to it.
    const tick = () => document.visibilityState === "visible" && loadOrders(true);
    const t = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [loggedIn, loadProducts, loadOrders]);
  useEffect(() => {
    const t = SECTIONS.find((s) => s.key === section)!.label;
    document.title = `${t} – PitStop 1216 admin`;
  }, [section]);

  const go = useCallback(
    (key: SectionKey, next?: Intent) => {
      setIntent(next ? { section: key, intent: next } : null);
      setDrawer(false);
      if (pathOf(key) !== window.location.pathname) window.history.pushState(null, "", pathOf(key));
      window.scrollTo({ top: 0 });
      if (key === "orders") loadOrders();
    },
    [loadOrders],
  );
  const intentDone = useCallback(() => setIntent(null), []);
  const intentFor = (key: SectionKey) => (intent?.section === key ? intent.intent : null);

  const searchData = useMemo(() => ({ orders, products: items, bikes }), [orders, items, bikes]);

  async function logout() {
    await api("/logout", { method: "POST" }).catch(() => {});
    clearApiCache(); // the next person to log in on this computer must not see kept answers
    setReady({ products: false, orders: false });
    setUser(null);
  }
  function toggleSidebar() {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "0" : "1");
    setCollapsed(!collapsed);
  }

  if (user === undefined) return null;
  if (!user) return <LoginForm onLogin={setUser} />;

  const badges: Badges = {
    orders: { n: orders.filter((o) => o.status === "pending").length, tone: "danger" },
    bookings: { n: bookings.filter((b) => b.status === "new").length, tone: "brand" },
    products: { n: items.filter((p) => adminStock(p) !== "in").length, tone: "warn" },
  };
  const title = SECTIONS.find((s) => s.key === section)!.label;
  const sidebar = { section, sections: sectionsFor(user.role), go: (k: SectionKey) => go(k), badges, me: user, onLogout: logout };

  const content: Record<SectionKey, React.ReactNode> = {
    dashboard: <DashboardPage go={go} toast={toast} onOrdersChanged={() => (loadOrders(true), loadProducts())} name={user.name} />,
    orders: !ready.orders ? <ListSkeleton /> : <OrdersTab orders={orders} setOrders={setOrders} toast={toast} reloadProducts={loadProducts} intent={intentFor("orders")} onIntentDone={intentDone} />,
    bookings: !ready.orders ? <ListSkeleton /> : <BookingsSection bookings={bookings} setBookings={setBookings} toast={toast} />,
    products: !ready.products ? <ListSkeleton /> : <ProductsTab items={items} setItems={setItems} toast={toast} reload={loadProducts} intent={intentFor("products")} onIntentDone={intentDone} />,
    bikes: <BikesTab toast={toast} intent={intentFor("bikes")} onIntentDone={intentDone} />,
    customers: <CustomersTab toast={toast} intent={intentFor("customers")} onIntentDone={intentDone} />,
    suppliers: <SuppliersTab products={items} toast={toast} reloadProducts={loadProducts} intent={intentFor("suppliers")} onIntentDone={intentDone} />,
    reports: <ReportsSection toast={toast} />,
    settings: <SettingsTab toast={toast} />,
    team: <TeamSection me={user} toast={toast} />,
    profile: <ProfileSection me={user} toast={toast} onMeChange={(patch) => setUser((u) => (u ? { ...u, ...patch } : u))} />,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen">
        {/* desktop menu */}
        <div className="sticky top-0 h-screen shrink-0 max-[1023px]:hidden">
          <Sidebar {...sidebar} collapsed={collapsed} onToggle={toggleSidebar} />
        </div>

        {/* phone / tablet menu */}
        <AnimatePresence>
          {drawer && (
            <>
              <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="fixed inset-0 z-40 bg-black/60 min-[1024px]:hidden" />
              <motion.div
                key="drawer"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 38 }}
                onKeyDown={(e) => e.key === "Escape" && setDrawer(false)}
                className="fixed inset-y-0 left-0 z-50 min-[1024px]:hidden"
              >
                <Sidebar {...sidebar} drawer />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-black/80 px-6 py-3 [backdrop-filter:blur(12px)_saturate(140%)] max-[560px]:px-4">
            <button
              onClick={() => setDrawer(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[12px] border border-line bg-panel text-ink min-[1024px]:hidden"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <h1 className="mr-auto min-w-0 truncate text-[1.25rem] font-semibold tracking-[-.01em] max-[640px]:hidden">{title}</h1>
            <div className="flex flex-1 justify-end min-[641px]:max-w-[400px]">
              <SearchBox data={searchData} go={go} />
            </div>
            <NewMenu go={go} />
          </header>

          <main className="mx-auto max-w-[1280px] px-6 pt-6 pb-16 max-[1023px]:pb-28 max-[560px]:px-4">
            <h1 className="mb-4 text-[1.3rem] font-semibold min-[641px]:hidden">{title}</h1>
            <AnimatePresence mode="wait" initial={false}>
              {/* opacity only: a transform here would break the sections' fixed drawers */}
              <motion.div key={section} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                {content[section]}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <BottomNav section={section} go={(k) => go(k)} badges={badges} onMore={() => setDrawer(true)} />
      <Toasts items={toasts} />
    </MotionConfig>
  );
}
