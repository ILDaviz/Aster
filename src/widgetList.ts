// Aster, © 2026 LoZazaMastro. GPL-3.0-or-later with the terms in NOTICE.md: keep this line.
// Which Control Center widgets there are, which are on and in what order. Pure logic, so it runs in tests.
import type { WidgetId } from "./types";

export const DEFAULT_WIDGETS: WidgetId[] = ["activity", "weather", "news", "music", "audio", "apps", "notifications", "friends", "lossless", "opensense"];
/** Where each one is until the player moves it. */
export const DEFAULT_WIDGET_ORDER: WidgetId[] = ["weather", "news", "activity", "music", "apps", "audio", "notifications", "friends", "lossless", "opensense"];

// Up to version 5 Discord and Steam had a widget each: they are one, Friends.
type Saved = WidgetId | "discord" | "steamFriends";
const FIRST: Saved[] = ["activity", "weather", "news", "music", "audio", "apps"];
const EARLIER: Saved[] = [...FIRST, "notifications", "discord", "steamFriends"];
const now = (id: Saved): WidgetId => id === "discord" || id === "steamFriends" ? "friends" : id;

export const widgetSettingsVersion = 6;
export function visibleWidgets(widgets?: readonly Saved[], version?: number): WidgetId[] {
  if (!widgets) return DEFAULT_WIDGETS;
  // A restored backup can bring the two old names back.
  if ((version ?? 0) >= widgetSettingsVersion) return widgets.some(id => id !== now(id)) ? [...new Set(widgets.map(now))] : widgets as WidgetId[];
  const updated = new Set(widgets);
  if ((version ?? 0) < 2) {
    if (widgets.includes("activity")) updated.add("notifications");
    if (FIRST.every(id => widgets.includes(id))) updated.add("discord");
  }
  // Migrate only the complete previous default. Keep a custom layout opt-in.
  if ((version ?? 0) < 3 && EARLIER.every(id => id === "steamFriends" || updated.has(id))) updated.add("steamFriends");
  if ((version ?? 0) < 4 && EARLIER.every(id => updated.has(id))) updated.add("lossless");
  if ((version ?? 0) < 5 && updated.has("lossless") && EARLIER.every(id => updated.has(id))) updated.add("opensense");
  return [...new Set([...updated].map(now))];
}

/** Of the two widgets Friends replaces, only Steam's was on. */
export function onlySteamFriends(widgets?: readonly Saved[]) {
  return !!widgets?.includes("steamFriends") && !widgets.includes("discord");
}

/** The saved order, with Friends where the first of the two it replaces was (of those that were on), then the widgets
 *  the player never moved. */
export function widgetOrderOf(saved?: readonly Saved[] | null, widgets?: readonly Saved[]): WidgetId[] {
  const kept = (Array.isArray(saved) ? saved as Saved[] : []).filter(id => id !== "discord" || !onlySteamFriends(widgets));
  return [...new Set([...kept.map(now), ...DEFAULT_WIDGET_ORDER])]
    .filter(id => DEFAULT_WIDGET_ORDER.includes(id));
}
