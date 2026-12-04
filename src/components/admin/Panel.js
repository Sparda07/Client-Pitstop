"use client";
import { useEffect } from "react";

// Side panel used by Customers and Suppliers
export default function Panel({ title, onClose, children, wide }) {
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className={"panel" + (wide ? " wide" : "")}>
        <header><h2>{title}</h2><button type="button" className="ghost" aria-label="Close" onClick={onClose}>✕</button></header>
        <div className="pbody">{children}</div>
      </aside>
    </>
  );
}
