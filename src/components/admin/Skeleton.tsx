// Grey placeholder shapes shown while a section loads, in the same layout as the real content.

/** One pulsing grey block. */
export function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-[10px] bg-white/[.06] ${className}`} />;
}

/** A toolbar and table rows (Orders, Customers, Suppliers, Products, Used bikes). */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid gap-3">
      <div className="flex flex-wrap gap-3">
        <Bone className="h-10 w-[260px] max-w-full" />
        <Bone className="h-10 w-24" />
        <Bone className="h-10 w-24" />
      </div>
      <div className="grid gap-[1px] overflow-hidden rounded-[8px] border border-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 bg-panel px-4 py-3.5">
            <Bone className="h-4 flex-[2]" />
            <Bone className="h-4 flex-1 max-[560px]:hidden" />
            <Bone className="h-4 flex-1" />
            <Bone className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A grid of cards (Team, Reports). */
export function CardsSkeleton({ cards = 6, className = "h-[120px]" }: { cards?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
      {Array.from({ length: cards }, (_, i) => (
        <Bone key={i} className={`rounded-[16px] ${className}`} />
      ))}
    </div>
  );
}

/** A form (Settings, My profile). */
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid max-w-[520px] gap-4">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="grid gap-2">
          <Bone className="h-3 w-32" />
          <Bone className="h-11" />
        </div>
      ))}
      <Bone className="h-11 w-36" />
    </div>
  );
}
