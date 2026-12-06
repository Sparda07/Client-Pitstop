"use client";

import type { Profile } from "../types";

/** Name, age, email, phone, address and a short note – used in My profile and in the Team panels. */
export function ProfileFields({ value }: { value?: Partial<Profile> }) {
  const v = value ?? {};
  return (
    <>
      <div className="grid grid-cols-[1fr_120px] gap-[.8rem] max-[480px]:grid-cols-1">
        <label>
          Full name
          <input name="fullName" defaultValue={v.fullName ?? ""} maxLength={80} autoComplete="name" />
        </label>
        <label>
          Age
          <input name="age" type="number" min={14} max={100} defaultValue={v.age ?? ""} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-[.8rem] max-[480px]:grid-cols-1">
        <label>
          Email
          <input name="email" type="email" defaultValue={v.email ?? ""} maxLength={120} autoComplete="email" />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" defaultValue={v.phone ?? ""} maxLength={30} autoComplete="tel" />
        </label>
      </div>
      <label>
        Address
        <input name="address" defaultValue={v.address ?? ""} maxLength={200} autoComplete="street-address" />
      </label>
      <label>
        About (job, notes)
        <textarea name="about" rows={3} defaultValue={v.about ?? ""} maxLength={500} />
      </label>
    </>
  );
}

/** The profile picture, or initials in a yellow circle when there is none. */
export function Avatar({ name, src = "", size = "h-10 w-10 text-[.95rem]" }: { name: string; src?: string; size?: string }) {
  if (src)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small square JPEG from R2, already the right size
      <img src={src} alt="" className={`shrink-0 rounded-full bg-panel object-cover ring-2 ring-brand/70 ${size}`} />
    );
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "?";
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ffd54a,#fdbe0a_55%,#e09a00)] font-bold text-black shadow-[0_8px_24px_-10px_rgba(253,190,10,.7)] ${size}`}
    >
      {initials}
    </span>
  );
}
