import { useEffect, useState } from "react";

/** `value`, but only after it stopped changing for `ms` milliseconds (search boxes: filter once typing pauses). */
export function useDebounced<T>(value: T, ms = 180): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
