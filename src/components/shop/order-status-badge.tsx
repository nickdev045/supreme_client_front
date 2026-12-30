import {
  BadgeCheck,
  Banknote,
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { OrderStateKey } from "@/lib/order-state";

const STATUS_LOOK: Record<OrderStateKey, { icon: LucideIcon; className: string }> = {
  PENDING: {
    icon: Clock,
    className: "bg-[var(--status-pending-bg)] text-[var(--status-pending)]",
  },
  APPROVED: {
    icon: BadgeCheck,
    className: "bg-[var(--status-approved-bg)] text-[var(--status-approved)]",
  },
  READY_FOR_SHIPPING: {
    icon: Truck,
    className: "bg-[var(--status-ready-bg)] text-[var(--status-ready)]",
  },
  DELIVERED: {
    icon: CircleCheck,
    className: "bg-[var(--status-delivered-bg)] text-[var(--status-delivered)]",
  },
  PAID: {
    icon: Banknote,
    className: "bg-[var(--status-delivered-bg)] text-[var(--status-delivered)]",
  },
  CANCELED: {
    icon: CircleX,
    className: "bg-[var(--status-canceled-bg)] text-[var(--status-canceled)]",
  },
  UNKNOWN: {
    icon: CircleDashed,
    className: "bg-[var(--status-unknown-bg)] text-[var(--status-unknown)]",
  },
};

type OrderStatusBadgeProps = {
  state: OrderStateKey;
  label: string;
};

export function OrderStatusBadge({ state, label }: OrderStatusBadgeProps) {
  const look = STATUS_LOOK[state];
  const Icon = look.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide uppercase ${look.className}`}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" strokeWidth={2.25} />
      {label}
    </span>
  );
}
