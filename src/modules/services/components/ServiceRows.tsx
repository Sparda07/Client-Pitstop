"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { SERVICES, type Service } from "@/config/site";
import { taka } from "@/lib/format";
import { includedItems } from "../content";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Every service as a big row (photo one side, details the other), alternating left and right. */
export function ServiceRows() {
  return (
    <section aria-label="Our services" className="grid gap-24 px-[max(5vw,calc((100vw_-_1180px)/2))] py-24 max-[560px]:gap-16 max-[560px]:py-16">
      {SERVICES.map((s, i) => (
        <Row key={s.name} s={s} i={i} />
      ))}
    </section>
  );
}

function Row({ s, i }: { s: Service; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const flip = i % 2 === 1;
  const items = includedItems(s.note);
  const book = s.link ? { href: s.link, label: "Visit the shop" } : { href: "/book?service=" + encodeURIComponent(s.name), label: "Book this service" };

  return (
    <div ref={ref} className="grid grid-cols-2 items-center gap-14 max-[860px]:grid-cols-1 max-[860px]:gap-8">
      <motion.div
        initial={{ opacity: 0, x: flip ? 60 : -60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: EASE }}
        className={`group relative aspect-[4/3] overflow-hidden rounded-[24px] border border-line ${flip ? "min-[861px]:order-2" : ""}`}
      >
        <motion.img src={s.img} alt={s.name} style={{ y: imgY }} className="absolute inset-[-8%] h-[116%] w-[116%] object-cover transition-[filter] duration-500 group-hover:brightness-110" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.55),transparent_50%)]" />
        <span className="absolute bottom-5 left-5 rounded-full bg-brand px-4 py-1.5 text-[.85rem] font-semibold text-black">
          {typeof s.price === "number" ? "from " : ""}
          {taka(s.price)}
        </span>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: "-100px" }}
        variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.07 } } }}
        className="flex flex-col gap-4"
      >
        <motion.span variants={fadeUp} aria-hidden="true" className="w-fit">
          <span
            data-text={String(i + 1).padStart(2, "0")}
            style={{ animationDelay: `${i * 0.8}s` }}
            className="glitch text-[clamp(3.5rem,8vw,6rem)] leading-none font-semibold text-brand [text-shadow:0_0_30px_rgba(253,190,10,.25)]"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
        </motion.span>
        <motion.h2 variants={fadeUp} className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-light">
          {s.name}
        </motion.h2>
        <motion.p variants={fadeUp} className="max-w-[48ch] text-soft">
          {s.note}.
        </motion.p>
        <motion.ul variants={fadeUp} className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-2 p-0 max-[480px]:grid-cols-1">
          {items.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-ink">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-[.8rem] text-brand" aria-hidden="true">
                ✓
              </span>
              {item}
            </li>
          ))}
        </motion.ul>
        <motion.div variants={fadeUp} className="pt-2">
          <Link
            href={book.href}
            className="group/b inline-flex items-center gap-2 rounded-[10px] border border-brand/60 px-5 py-3 font-medium text-brand no-underline transition-colors hover:bg-brand hover:text-black"
          >
            {book.label}
            <span aria-hidden="true" className="transition-transform group-hover/b:translate-x-1">
              →
            </span>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

const fadeUp = { hidden: { opacity: 0, y: 22 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };
