"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import ProductsTab from "./ProductsTab";
import OrdersTab from "./OrdersTab";
import SettingsTab from "./SettingsTab";
import OverviewTab from "./OverviewTab";
import CustomersTab from "./CustomersTab";
import SuppliersTab from "./SuppliersTab";

export default function AdminApp() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = logged out
  const [tab, setTab] = useState("overview");
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loginMsg, setLoginMsg] = useState("");
  const [shake, setShake] = useState(false);
  const nid = useRef(0);

  const toast = useCallback((text, err) => {
    const id = ++nid.current;
    setToasts((t) => [...t, { id, text, err }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const loadProducts = useCallback(async () => { try { setItems(await api("/products?full=1")); } catch (e) { toast(e.message, 1); } }, [toast]);
  const loadOrders = useCallback(async (quiet) => { try { setOrders(await api("/orders")); } catch (e) { if (!quiet) toast(e.message, 1); } }, [toast]);

  useEffect(() => { api("/me").then((d) => setUser(d.user)).catch(() => setUser(null)); }, []);
  useEffect(() => { const f = () => setUser(null); window.addEventListener("pitstop-logout", f); return () => window.removeEventListener("pitstop-logout", f); }, []);
  useEffect(() => {
    if (!user) return;
    loadProducts(); loadOrders(true);
    const t = setInterval(() => loadOrders(true), 30000);
    return () => clearInterval(t);
  }, [user, loadProducts, loadOrders]);

  async function login(e) {
    e.preventDefault(); setLoginMsg("");
    try { setUser((await api("/login", { method: "POST", body: Object.fromEntries(new FormData(e.target)) })).user); }
    catch (err) { setLoginMsg(err.message); setShake(false); setTimeout(() => setShake(true), 10); }
  }
  async function logout() { await api("/logout", { method: "POST" }).catch(() => {}); setUser(null); }

  if (user === undefined) return null;
  if (!user) return (
    <section className="login">
      <form onSubmit={login} className={shake ? "shake" : ""}>
        <img src="/logo.png" alt="PitStop 1216" />
        <h1>Team login</h1>
        <label>Name<input name="user" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn" type="submit">Log in</button>
        <p id="loginMsg" role="alert">{loginMsg}</p>
      </form>
    </section>
  );

  const pending = orders.filter((o) => o.status === "pending").length;
  return (
    <>
      <header className="top">
        <img src="/logo.png" alt="PitStop 1216" />
        <div className="who"><span>{user}</span><a href="/" target="_blank">View website</a><button className="ghost" onClick={logout}>Log out</button></div>
      </header>
      <main>
        <nav className="tabs">
          {[["overview", "Overview"], ["products", "Products"], ["orders", "Orders"], ["customers", "Customers"], ["suppliers", "Suppliers"], ["settings", "Settings"]].map(([k, l]) => (
            <button key={k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); if (k === "orders") loadOrders(); }}>{l}{k === "orders" && pending ? <span id="ordBadge">{pending}</span> : null}</button>
          ))}
        </nav>
        {tab === "overview" && <OverviewTab toast={toast} />}
        {tab === "products" && <ProductsTab items={items} setItems={setItems} toast={toast} reload={loadProducts} />}
        {tab === "orders" && <OrdersTab orders={orders} setOrders={setOrders} toast={toast} reloadProducts={loadProducts} />}
        {tab === "customers" && <CustomersTab toast={toast} />}
        {tab === "suppliers" && <SuppliersTab products={items} toast={toast} reloadProducts={loadProducts} />}
        {tab === "settings" && <SettingsTab toast={toast} />}
      </main>
      <div className="toasts" role="status">{toasts.map((t) => <div key={t.id} className={"toast" + (t.err ? " err" : "")}>{t.text}</div>)}</div>
    </>
  );
}
