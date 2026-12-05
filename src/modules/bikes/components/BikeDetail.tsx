"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/config/site";
import { km, taka, tel, waTo } from "@/lib/format";
import type { UsedBike } from "../types";
import { bikeWhatsAppText } from "../text";
import { BikeGallery } from "./BikeGallery";

/** A bike's page: photos, price, ODO, specs, description and how to contact the seller. */
export function BikeDetail({ bike }: { bike: UsedBike }) {
  const sold = bike.status === "sold";
  const phone = bike.contactPhone || SITE.phone1;
  const seller = bike.contactName || SITE.name;
  const [pageUrl, setPageUrl] = useState("");
  useEffect(() => setPageUrl(window.location.href), []);

  const facts: [string, string][] = [
    ["Price", taka(bike.price)],
    ["ODO", km(bike.odo)],
    ...(bike.year ? ([["Model year", String(bike.year)]] as [string, string][]) : []),
    ...(bike.brand ? ([["Brand", bike.brand]] as [string, string][]) : []),
  ];

  return (
    <div className="grid grid-cols-[1.25fr_1fr] items-start gap-10 max-[900px]:grid-cols-1">
      <BikeGallery images={bike.images} title={bike.title} sold={sold} />

      <div className="grid gap-6">
        <div>
          <small className="text-[.8rem] tracking-[.12em] text-muted uppercase">{bike.brand || "Second-hand bike"}</small>
          <h2 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-light">{bike.title}</h2>
          <p className={`mt-2 text-[2rem] font-medium ${sold ? "text-muted line-through" : "text-brand"}`}>{taka(bike.price)}</p>
          {sold ? <p className="text-danger">This bike has been sold.</p> : null}
        </div>

        <dl className="grid grid-cols-2 gap-3">
          {facts.map(([k, v]) => (
            <div key={k} className="rounded-[14px] border border-line bg-panel px-4 py-3">
              <dt className="text-[.75rem] tracking-[.1em] text-muted uppercase">{k}</dt>
              <dd className="m-0 text-[1.1rem] text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        {!sold ? (
          <div className="rounded-[18px] border border-brand/30 bg-[linear-gradient(135deg,rgba(253,190,10,.10),rgba(253,190,10,.02))] p-5">
            <p className="text-[.8rem] tracking-[.12em] text-brand uppercase">Interested? Contact the seller</p>
            <p className="mt-1 text-[1.1rem] text-ink">{seller}</p>
            <p className="text-muted">{phone}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={waTo(phone, bikeWhatsAppText(bike, pageUrl))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#25D366] px-5 py-3 font-medium text-black no-underline transition-transform hover:-translate-y-px"
              >
                WhatsApp
              </a>
              <a href={tel(phone)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-brand px-5 py-3 font-medium text-black no-underline transition-transform hover:-translate-y-px">
                Call now
              </a>
            </div>
          </div>
        ) : null}

        {bike.specs.length ? (
          <div>
            <h3 className="mb-3 text-[1rem] font-medium tracking-[.08em] text-muted uppercase">Specifications</h3>
            <dl className="overflow-hidden rounded-[14px] border border-line">
              {bike.specs.map((s, k) => (
                <div key={s.label + k} className={`grid grid-cols-[40%_1fr] gap-4 px-4 py-3 ${k % 2 ? "bg-panel" : "bg-raised"}`}>
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="m-0 text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        {bike.description ? <p className="leading-[1.7] whitespace-pre-line text-soft">{bike.description}</p> : null}
      </div>
    </div>
  );
}
