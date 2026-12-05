import Link from "next/link";
import { km, taka } from "@/lib/format";
import type { UsedBike } from "../types";

/** Bike tile in the list: photo, name, year and ODO, price. The whole card opens the bike's page. */
export function BikeCard({ bike }: { bike: UsedBike }) {
  const sold = bike.status === "sold";
  const cover = bike.images[0];
  return (
    <Link
      href={`/bikes/${bike.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-page no-underline transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1.5 hover:border-brand/60 hover:shadow-[0_20px_44px_-22px_rgba(253,190,10,.45)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-raised">
        {cover ? (
          <img src={cover} alt={bike.title} loading="lazy" className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07] ${sold ? "grayscale-[60%]" : ""}`} />
        ) : (
          <div className="grid h-full place-items-center text-muted">No photo yet</div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          {bike.featured && !sold ? <span className="rounded-full bg-brand px-3 py-1 text-[.72rem] font-semibold tracking-[.06em] text-black uppercase">Featured</span> : null}
          {sold ? <span className="rounded-full bg-danger px-3 py-1 text-[.72rem] font-semibold tracking-[.06em] text-white uppercase">Sold</span> : null}
        </div>
        {bike.images.length > 1 ? (
          <span className="absolute right-3 bottom-3 rounded-full bg-black/70 px-2.5 py-1 text-[.72rem] text-ink backdrop-blur-sm">{bike.images.length} photos</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <small className="text-[.78rem] tracking-[.1em] text-muted uppercase">{bike.brand || "Motorcycle"}</small>
        <h3 className="text-[1.2rem] font-normal text-ink transition-colors group-hover:text-brand">{bike.title}</h3>
        <p className="flex flex-wrap gap-x-3 text-[.88rem] text-muted">
          {bike.year ? <span>{bike.year}</span> : null}
          <span>ODO {km(bike.odo)}</span>
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <span className={`text-[1.35rem] font-medium ${sold ? "text-muted line-through" : "text-brand"}`}>{taka(bike.price)}</span>
          <span className="text-[.85rem] text-muted transition-[color,transform] group-hover:translate-x-1 group-hover:text-brand">Details →</span>
        </div>
      </div>
    </Link>
  );
}
