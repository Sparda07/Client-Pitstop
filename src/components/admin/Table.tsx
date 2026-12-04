import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";

/** Scrollable bordered table. `clickable` = rows highlight and show a pointer. */
export function Table({ head, children, clickable = false }: { head: ReactNode; children: ReactNode; clickable?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-[8px] border border-line bg-panel">
      <table
        className={`w-full border-collapse text-[.88rem] [&_tr:last-child_td]:border-b-0 ${clickable ? "[&_tbody_tr]:cursor-pointer [&_tbody_tr:hover]:bg-raised" : ""}`}
      >
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Header cell. `num` = right-aligned number column. */
export function Th({ num = false, className = "", ...rest }: ThHTMLAttributes<HTMLTableCellElement> & { num?: boolean }) {
  return (
    <th
      className={`border-b border-line px-[.8rem] py-[.6rem] text-[.75rem] font-medium whitespace-nowrap text-muted ${num ? "text-right" : "text-left"} ${className}`}
      {...rest}
    />
  );
}

/** Body cell. `num` = right-aligned number column. */
export function Td({ num = false, className = "", ...rest }: TdHTMLAttributes<HTMLTableCellElement> & { num?: boolean }) {
  return <td className={`border-b border-[#1d1d1d] px-[.8rem] py-[.6rem] ${num ? "text-right whitespace-nowrap" : ""} ${className}`} {...rest} />;
}
