"use client";

import { useState } from "react";
import { btnBase } from "./styles";

const LINKS = [
  ["#home", "Home"],
  ["#services", "Services"],
  ["#shop", "Products"],
  ["#about", "About us"],
  ["#contact", "Contact"],
];

const burgerLine =
  "absolute right-[10px] left-[10px] h-[2px] rounded-[2px] bg-current [transition:top_.25s,transform_.25s,opacity_.2s]";

/** Sticky glass header with logo and menu (a slide-down panel on phones). */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-transparent px-[5vw] py-[.7rem] before:absolute before:inset-0 before:-z-1 before:bg-black/45 before:content-[''] before:[-webkit-backdrop-filter:blur(14px)_saturate(140%)] before:[backdrop-filter:blur(14px)_saturate(140%)]">
      <a href="#home">
        <img src="/logo.png" alt="PitStop 1216" className="block h-10 max-[900px]:h-8 max-[560px]:h-[26px]" />
      </a>
      <button
        className="group relative hidden h-11 w-11 cursor-pointer border-0 bg-transparent p-0 text-brand max-[900px]:block"
        aria-expanded={open}
        aria-label="Open menu"
        onClick={() => setOpen(!open)}
      >
        <span className={`${burgerLine} top-[14px] group-aria-expanded:top-[21px] group-aria-expanded:[transform:rotate(45deg)]`} />
        <span className={`${burgerLine} top-[21px] group-aria-expanded:opacity-0`} />
        <span className={`${burgerLine} top-[28px] group-aria-expanded:top-[21px] group-aria-expanded:[transform:rotate(-45deg)]`} />
      </button>
      <nav
        id="nav"
        onClick={() => setOpen(false)}
        className={`flex items-center gap-[1.8rem] max-[900px]:absolute max-[900px]:top-[calc(100%+8px)] max-[900px]:right-[3vw] max-[900px]:left-[3vw] max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-0 max-[900px]:overflow-hidden max-[900px]:rounded-[12px] max-[900px]:border max-[900px]:border-t-2 max-[900px]:border-white/14 max-[900px]:border-t-brand max-[900px]:bg-[rgba(14,14,14,.5)] max-[900px]:[-webkit-backdrop-filter:blur(20px)_saturate(150%)] max-[900px]:[backdrop-filter:blur(20px)_saturate(150%)] ${
          open ? "" : "max-[900px]:hidden"
        }`}
      >
        {LINKS.map(([href, label], i) => (
          <a
            key={href}
            href={href}
            className={`text-[.9rem] text-ink no-underline hover:text-brand max-[900px]:border-t max-[900px]:border-white/8 max-[900px]:px-[1.3rem] max-[900px]:py-4 ${i === 0 ? "max-[900px]:border-t-0" : ""}`}
          >
            {label}
          </a>
        ))}
        <a
          href="#book"
          className={`${btnBase} px-[1.1rem] py-[.4rem] text-[.85rem] [transition:background_.2s,color_.2s,box-shadow_.2s] hover:bg-black hover:text-brand hover:shadow-[inset_0_0_0_2px_var(--color-brand)] hover:filter-none focus-visible:bg-black focus-visible:text-brand focus-visible:shadow-[inset_0_0_0_2px_var(--color-brand)] focus-visible:filter-none max-[900px]:mx-[1.3rem] max-[900px]:mt-[.8rem] max-[900px]:mb-4 max-[900px]:text-center`}
        >
          Book service
        </a>
      </nav>
    </header>
  );
}
