"use client";
import { wa } from "@/lib/site";

export default function HeroBar({ services }) {
  return (
    <form className="quick" onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      window.open(wa(`Service booking request\nBike: ${f.bike}\nService: ${f.service}`), "_blank");
    }}>
      <label>Service<select name="service">{services.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>Your bike<input name="bike" placeholder="e.g. Yamaha R15" required /></label>
      <button className="btn" type="submit">Book now</button>
    </form>
  );
}
