"use client";

import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useScrolled } from "@/hooks/useScrolled";
import { BookButton } from "./BookButton";
import { CartButton } from "./CartButton";
import { DesktopNav } from "./DesktopNav";
import { MenuButton, MobileMenu } from "./MobileMenu";

/**
 * Sticky glass header. At the top of the page it is a full-width bar; once the visitor scrolls
 * it lifts off into a floating, rounded bar with a yellow reading-progress line.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(24);
  const path = usePathname();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  // Going to another page closes the phone menu.
  useEffect(() => setOpen(false), [path]);

  // The open phone menu closes on Escape, or when the visitor scrolls the page on.
  // (Locking the page scroll instead makes mobile browsers jump.)
  useEffect(() => {
    if (!open) return;
    const startY = window.scrollY;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onScroll = () => Math.abs(window.scrollY - startY) > 60 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      {/* The header keeps one height, so the page never jumps; only the bar inside moves. */}
      <header className="sticky top-0 z-30 h-16 max-[900px]:h-14 max-[560px]:h-[50px]">
        <div
          className={`absolute flex items-center justify-between overflow-hidden border transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] [backdrop-filter:blur(14px)_saturate(140%)] ${
            scrolled
              ? "top-2.5 right-3 left-3 h-[52px] rounded-[16px] border-white/10 bg-[rgba(10,10,10,.78)] px-4 shadow-[0_12px_40px_-10px_rgba(0,0,0,.7),inset_0_1px_0_rgba(255,255,255,.06)] min-[901px]:right-[max(1.5rem,calc((100vw_-_1180px)/2))] min-[901px]:left-[max(1.5rem,calc((100vw_-_1180px)/2))] min-[901px]:px-5"
              : "top-0 right-0 left-0 h-full rounded-none border-transparent border-b-line bg-black/45 px-[5vw]"
          }`}
        >
          <Link href="/" className="shrink-0" aria-label="PitStop 1216 – home">
            <img
              src="/logo.png"
              alt="PitStop 1216"
              className={`block transition-[height] duration-500 ${scrolled ? "h-8 max-[560px]:h-[26px]" : "h-10 max-[900px]:h-8 max-[560px]:h-[26px]"}`}
            />
          </Link>
          <nav className="flex items-center gap-3 max-[900px]:gap-1" aria-label="Main">
            <DesktopNav path={path} />
            <CartButton />
            <BookButton className="max-[900px]:hidden" />
            <MenuButton open={open} onToggle={() => setOpen(!open)} />
          </nav>
          <motion.span
            aria-hidden="true"
            style={{ scaleX: progress }}
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-brand/60 via-brand to-[#ffe27a] transition-opacity duration-300 ${scrolled ? "opacity-100" : "opacity-0"}`}
          />
        </div>
        <MobileMenu open={open} path={path} floating={scrolled} onClose={() => setOpen(false)} />
      </header>
    </MotionConfig>
  );
}
