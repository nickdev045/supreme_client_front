const ORDER_STATES = [
  "PENDING",
  "APPROVED",
  "READY_FOR_SHIPPING",
  "DELIVERED",
  "CANCELED",
  // Deprecated in the backend (payment is now a separate flag), kept for old data.
  "PAID",
] as const;

export type OrderStateKey = (typeof ORDER_STATES)[number] | "UNKNOWN";

export function orderStateKey(state: string): OrderStateKey {
  const normalized = state.trim().toUpperCase();
  return ORDER_STATES.find((known) => known === normalized) ?? "UNKNOWN";
}
