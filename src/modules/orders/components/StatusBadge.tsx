import { STATUS_LABEL } from "../status";
import type { OrderStatus } from "../types";

const COLOR: Record<OrderStatus, string> = {
  pending: "bg-[#ff9d2e] text-black",
  confirmed: "bg-[#FDBE0A] text-black",
  shipped: "bg-[#4aa3ff] text-black",
  delivered: "bg-[#3ecf8e] text-black",
  cancelled: "bg-[#E8262B] text-white",
};

/** Coloured order status pill. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded-[10px] px-[.6rem] py-[.15rem] text-[.75rem] ${COLOR[status] ?? "bg-[#333]"}`}>{STATUS_LABEL[status] || status}</span>;
}
