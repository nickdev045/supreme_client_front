import { describe, expect, it } from "vitest";

import {
  formatScheduleWindowSummary,
  resolveScheduleBannerText,
} from "./order-schedule";
import type { ActionScheduleStatus, OrderRestrictionWindow } from "./api/types";

const sampleWindow: OrderRestrictionWindow = {
  id: "w-1",
  enabled: true,
  label: "Cierre nocturno",
  days: [1, 2, 3, 4, 5],
  start_time: "18:00",
  end_time: "06:00",
  applies_to: ["new_orders", "order_additions"],
  mode: "BLOCK",
  notice_message: null,
};

describe("storefront order schedule formatting", () => {
  it("formats deduplicated window ranges with label and timezone", () => {
    expect(
      formatScheduleWindowSummary([sampleWindow, sampleWindow], "America/Bogota"),
    ).toBe("Cierre nocturno (18:00–06:00) (America/Bogota)");
  });

  it("prefers custom notice_message over fallback", () => {
    const schedule: ActionScheduleStatus = {
      status: "ALLOW_WITH_NOTICE",
      active_windows: [{ ...sampleWindow, mode: "ALLOW_WITH_NOTICE", notice_message: "Aviso custom" }],
      notice_message: "Aviso custom",
    };
    expect(resolveScheduleBannerText(schedule, "Fallback", "America/New_York")).toBe(
      "Aviso custom — Cierre nocturno (18:00–06:00) (America/New_York)",
    );
  });

  it("uses fallback when notice_message is null", () => {
    const schedule: ActionScheduleStatus = {
      status: "BLOCK",
      active_windows: [{ ...sampleWindow, label: null }],
      notice_message: null,
    };
    expect(resolveScheduleBannerText(schedule, "Cerrado")).toBe(
      "Cerrado — 18:00–06:00",
    );
  });
});
