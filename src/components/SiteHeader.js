"use client";
import { useState } from "react";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="top">
      <a href="#home"><img src="/logo.png" alt="PitStop 1216" className="logo" /></a>
      <button className="menu-btn" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(!open)}><span></span><span></span><span></span></button>
      <nav id="nav" className={open ? "open" : ""} onClick={() => setOpen(false)}>
        <a href="#home">Home</a><a href="#services">Services</a><a href="#shop">Products</a>
        <a href="#about">About us</a><a href="#contact">Contact</a>
        <a className="btn sm" href="#book">Book service</a>
      </nav>
    </header>
  );
}
