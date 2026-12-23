import { describe, expect, it } from "vitest";

import { orderStateKey } from "@/lib/order-state";

describe("orderStateKey", () => {
  it("keeps the shipping and delivery states", () => {
    expect(orderStateKey("READY_FOR_SHIPPING")).toBe("READY_FOR_SHIPPING");
    expect(orderStateKey(" delivered ")).toBe("DELIVERED");
  });

  it("never reports an unrecognized state as paid", () => {
    expect(orderStateKey("SOMETHING_NEW")).toBe("UNKNOWN");
  });
});
