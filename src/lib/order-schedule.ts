import type { ActionScheduleStatus, OrderRestrictionWindow } from "@/lib/api/types";

export function formatScheduleWindowSummary(
  windows: OrderRestrictionWindow[],
  timezone?: string,
): string {
  if (windows.length === 0) return "";
  const ranges = windows.map((w) =>
    w.label ? `${w.label} (${w.start_time}–${w.end_time})` : `${w.start_time}–${w.end_time}`,
  );
  const unique = [...new Set(ranges)].join(", ");
  return timezone ? `${unique} (${timezone})` : unique;
}

export function resolveScheduleBannerText(
  schedule: ActionScheduleStatus | undefined | null,
  fallbackMessage: string,
  timezone?: string,
): string {
  const custom = schedule?.notice_message?.trim();
  const base = custom || fallbackMessage;
  const summary = formatScheduleWindowSummary(schedule?.active_windows ?? [], timezone);
  return summary ? `${base} — ${summary}` : base;
}
