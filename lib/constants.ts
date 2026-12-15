export const ORDER_STATUSES: string[] = [
  "pending", "confirmed", "processing", "ready_for_shipping",
  "shipped", "delivered", "cancelled", "returned",
];

export const DELIVERY_STATUSES: string[] = [
  "preparing", "ready_for_dispatch", "dispatched", "in_transit",
  "delivered", "delivery_failed", "returned",
];

export const CONDITIONS: string[] = ["new", "used", "refurbished"];

export function humanize(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
