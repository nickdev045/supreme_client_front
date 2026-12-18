import { apiData, apiRequest } from "@/lib/api/client";
import type {
  OrderScheduleEvaluation,
  StoreCart,
  StoreOrder,
  StoreOrderListResponse,
} from "@/lib/api/types";
import { hasSellablePrice, toMoneyNumber } from "@/lib/format-money";

export function listStoreCarts(token: string) {
  return apiData<StoreCart[]>("/api/v1/customer/carts", {
    method: "GET",
    token,
  });
}

export function createStoreCart(token: string) {
  return apiData<StoreCart>("/api/v1/customer/carts", {
    method: "POST",
    token,
    body: {},
  });
}

export async function ensureStoreCart(token: string): Promise<StoreCart> {
  const carts = await listStoreCarts(token);
  if (carts[0]) return carts[0];
  return createStoreCart(token);
}

export function addStoreCartItem(
  token: string,
  cartId: number,
  input: { productId: string; quantity: string; presentationId?: string | null },
) {
  return apiData<StoreCart["cart_products"][number]>(`/api/v1/customer/carts/${cartId}/items`, {
    method: "POST",
    token,
    body: {
      fk_product: input.productId,
      ...(input.presentationId ? { fk_product_presentation: input.presentationId } : {}),
      quantity: input.quantity,
      selected: true,
    },
  });
}

export function updateStoreCartItem(
  token: string,
  cartId: number,
  itemId: number,
  input: { quantity: string },
) {
  return apiData<StoreCart["cart_products"][number]>(
    `/api/v1/customer/carts/${cartId}/items/${itemId}`,
    {
      method: "PATCH",
      token,
      body: input,
    },
  );
}

export function deleteStoreCartItem(token: string, cartId: number, itemId: number) {
  return apiRequest<null>(`/api/v1/customer/carts/${cartId}/items/${itemId}`, {
    method: "DELETE",
    token,
  });
}

export function checkoutStoreCart(
  token: string,
  input: {
    delivery_mode: "PICKUP" | "DELIVERY";
    delivery_address?: string | null;
    address_id?: number;
  },
) {
  return apiData<StoreOrder>("/api/v1/customer/checkout", {
    method: "POST",
    token,
    body: input,
  });
}

export function fetchStoreOrderSchedule(token: string) {
  return apiData<OrderScheduleEvaluation>("/api/v1/customer/order-schedule", {
    method: "GET",
    token,
  });
}

export function fetchStoreOrder(token: string, orderId: string) {
  return apiData<StoreOrder>(`/api/v1/customer/orders/${orderId}`, {
    method: "GET",
    token,
  });
}

export function cancelStoreOrder(token: string, orderId: string) {
  return apiData<StoreOrder>(`/api/v1/customer/orders/${orderId}/cancel`, {
    method: "POST",
    token,
    body: {},
  });
}

export function addStoreOrderItem(
  token: string,
  orderId: string,
  input: { productId: string; presentationId?: string | null; quantity: number },
) {
  return apiData<StoreOrder>(`/api/v1/customer/orders/${orderId}/items`, {
    method: "POST",
    token,
    body: {
      fk_product: input.productId,
      ...(input.presentationId ? { fk_product_presentation: input.presentationId } : {}),
      quantity: input.quantity,
    },
  });
}

const SHIPPED_DELIVERY_STATES = new Set(["ON_THE_WAY", "DELIVERED"]);

export function canCancelStoreOrder(order: StoreOrder): boolean {
  if (typeof order.cancellable === "boolean") return order.cancellable;
  if (order.state.trim().toUpperCase() !== "PENDING") return false;
  const deliveryState = order.delivery?.state?.trim().toUpperCase() ?? "";
  return !SHIPPED_DELIVERY_STATES.has(deliveryState);
}

export const STORE_ORDERS_PAGE_SIZE = 10;

export type FetchStoreOrdersParams = {
  page?: number;
  limit?: number;
  state?: string;
  sort?: "asc" | "desc";
};

export async function listStoreOrders(
  token: string,
  params: FetchStoreOrdersParams = {},
): Promise<StoreOrderListResponse> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? STORE_ORDERS_PAGE_SIZE));
  if (params.state?.trim()) query.set("state", params.state.trim());
  if (params.sort) query.set("sort", params.sort);

  return apiRequest<StoreOrderListResponse>(`/api/v1/customer/orders?${query}`, {
    method: "GET",
    token,
  });
}

export function cartItemCount(cart: StoreCart | null | undefined): number {
  if (!cart) return 0;
  return new Set(cart.cart_products.map((item) => item.fk_product)).size;
}

export function cartLineTotal(item: StoreCart["cart_products"][number]): number {
  if (!hasSellablePrice(item.unit_price)) return 0;
  return toMoneyNumber(Number(item.quantity) * toMoneyNumber(item.unit_price));
}

export function cartTotal(cart: StoreCart | null | undefined): number {
  if (!cart) return 0;
  return toMoneyNumber(cart.cart_products.reduce((sum, item) => sum + cartLineTotal(item), 0));
}

export function cartHasUnpricedItems(cart: StoreCart | null | undefined): boolean {
  if (!cart) return false;
  return cart.cart_products.some((item) => !hasSellablePrice(item.unit_price));
}

export function cartQuantitiesByProductId(
  cart: StoreCart | null | undefined,
): Record<string, number> {
  const quantities: Record<string, number> = {};
  if (!cart) return quantities;
  for (const item of cart.cart_products) {
    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) continue;
    quantities[item.fk_product] = (quantities[item.fk_product] ?? 0) + quantity;
  }
  return quantities;
}

export function cartBaseUnitsByProductId(
  cart: StoreCart | null | undefined,
): Record<string, number> {
  const quantities: Record<string, number> = {};
  if (!cart) return quantities;
  for (const item of cart.cart_products) {
    const quantity = Number(item.quantity);
    const factor = Number(item.presentation?.base_quantity ?? 1);
    if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(factor) || factor <= 0) {
      continue;
    }
    quantities[item.fk_product] = (quantities[item.fk_product] ?? 0) + quantity * factor;
  }
  return quantities;
}
