import Link from "next/link";
import { SITE } from "@/config/site";
import { tel } from "@/lib/format";

const heading = "mb-2 text-[.85rem] font-medium tracking-[.06em] text-brand uppercase";
const line = "text-[.9rem] text-muted";
const link = "no-underline hover:text-brand";

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#080808] px-[5vw] pt-14 pb-6">
      <div className="m-auto grid max-w-[1100px] grid-cols-[1.4fr_1fr_1fr] gap-8 max-[900px]:grid-cols-1">
        <div>
          <img src="/logo.png" alt="" className="mb-[.8rem] block h-10 max-[560px]:h-[34px]" />
          <p className={line}>{SITE.address}</p>
          {SITE.locationNote && <p className={`${line} font-bn font-normal`}>{SITE.locationNote}</p>}
        </div>
        <div>
          <h4 className={heading}>Contact</h4>
          <p className={line}>{SITE.hours}</p>
          <p className={line}><a className={link} href={tel(SITE.phone1)}>{SITE.phone1}</a></p>
          <p className={line}><a className={link} href={tel(SITE.phone2)}>{SITE.phone2}</a></p>
          <p className={line}><a className={link} href={"mailto:" + SITE.email}>{SITE.email}</a></p>
        </div>
        <div>
          <h4 className={heading}>Quick links</h4>
          <p className={line}><Link className={link} href="/services">Services</Link></p>
          <p className={line}><Link className={link} href="/products">Products</Link></p>
          <p className={line}><Link className={link} href="/about">About us</Link></p>
          <p className={line}><Link className={link} href="/book">Book a service</Link></p>
        </div>
      </div>
      <p className="mt-10 text-center text-[.8rem] text-muted">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </p>
    </footer>
  );
}
