"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useScrolled } from "@/hooks/useScrolled";
import { BikesTab } from "@/modules/bikes/components/BikesTab";
import { CustomersTab } from "@/modules/customers/components/CustomersTab";
import { OrdersTab } from "@/modules/orders/components/OrdersTab";
import type { Order } from "@/modules/orders/types";
import { OverviewTab } from "@/modules/overview/components/OverviewTab";
import { ProductsTab } from "@/modules/products/components/ProductsTab";
import type { AdminProduct } from "@/modules/products/types";
import { SettingsTab } from "@/modules/settings/components/SettingsTab";
import { SuppliersTab } from "@/modules/suppliers/components/SuppliersTab";
import { api, errorText, LOGOUT_EVENT, type Toast } from "./api-client";
import { AdminHeader } from "./components/AdminHeader";
import { LoginForm } from "./components/LoginForm";
import { Tabs, type TabKey } from "./components/Tabs";
import { Toasts, type ToastItem } from "./components/Toasts";

/** The whole /admin app: login, then tabs. Orders refresh every 30 seconds. */
export function AdminApp() {
  const [user, setUser] = useState<string | null | undefined>(undefined); // undefined = checking, null = logged out
  const [tab, setTab] = useState<TabKey>("overview");
  const [items, setItems] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const scrolled = useScrolled(8);

  const toast: Toast = useCallback((text, isError) => {
    const id = ++nextId.current;
    setToasts((t) => [...t, { id, text, isError }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const loadProducts = useCallback(async () => {
    try {
      setItems(await api<AdminProduct[]>("/products?full=1"));
    } catch (e) {
      toast(errorText(e), true);
    }
  }, [toast]);
  const loadOrders = useCallback(
    async (quiet?: boolean) => {
      try {
        setOrders(await api<Order[]>("/orders"));
      } catch (e) {
        if (!quiet) toast(errorText(e), true);
      }
    },
    [toast],
  );

  useEffect(() => {
    api<{ user: string }>("/me")
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, []);
  useEffect(() => {
    const f = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, f);
    return () => window.removeEventListener(LOGOUT_EVENT, f);
  }, []);
  useEffect(() => {
    if (!user) return;
    loadProducts();
    loadOrders(true);
    const t = setInterval(() => loadOrders(true), 30000);
    return () => clearInterval(t);
  }, [user, loadProducts, loadOrders]);

  async function logout() {
    await api("/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }

  if (user === undefined) return null;
  if (!user) return <LoginForm onLogin={setUser} />;

  const pending = orders.filter((o) => o.status === "pending").length;
  return (
    <MotionConfig reducedMotion="user">
      {/* Header and tabs stay together at the top while lists scroll underneath. */}
      <div
        className={`sticky top-0 z-10 border-b border-line [backdrop-filter:blur(12px)_saturate(140%)] transition-[background-color,box-shadow] duration-300 ${
          scrolled ? "bg-black/80 shadow-[0_12px_32px_-14px_rgba(0,0,0,.9)]" : "bg-black/92"
        }`}
      >
        <AdminHeader user={user} onLogout={logout} />
        <Tabs
          tab={tab}
          pending={pending}
          onChange={(k) => {
            setTab(k);
            if (k === "orders") loadOrders();
          }}
        />
      </div>
      <main className="m-auto max-w-[1200px] px-[5vw] pt-6 pb-16">
        {tab === "overview" && <OverviewTab toast={toast} />}
        {tab === "products" && <ProductsTab items={items} setItems={setItems} toast={toast} reload={loadProducts} />}
        {tab === "orders" && <OrdersTab orders={orders} setOrders={setOrders} toast={toast} reloadProducts={loadProducts} />}
        {tab === "bikes" && <BikesTab toast={toast} />}
        {tab === "customers" && <CustomersTab toast={toast} />}
        {tab === "suppliers" && <SuppliersTab products={items} toast={toast} reloadProducts={loadProducts} />}
        {tab === "settings" && <SettingsTab toast={toast} />}
      </main>
      <Toasts items={toasts} />
    </MotionConfig>
  );
}
