import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_WIDGETS, DEFAULT_WIDGET_ORDER, onlySteamFriends, visibleWidgets, widgetOrderOf, widgetSettingsVersion } from "./widgetList.ts";

const FIRST = ["activity", "weather", "news", "music", "audio", "apps"];
const same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort());

test("a player who never chose has every widget", () => {
  same(visibleWidgets(), DEFAULT_WIDGETS);
  same(DEFAULT_WIDGETS, DEFAULT_WIDGET_ORDER);
});

test("Discord and Steam become Friends, once, if either was on", () => {
  same(visibleWidgets(["weather", "discord", "steamFriends"], 5), ["weather", "friends"]);
  same(visibleWidgets(["weather", "steamFriends"], 5), ["weather", "friends"]);
  same(visibleWidgets(["discord"], 5), ["friends"]);
  same(visibleWidgets(["weather", "news"], 5), ["weather", "news"]);
});

test("what the earlier versions added is still added", () => {
  same(visibleWidgets(FIRST, 0), DEFAULT_WIDGETS);
  same(visibleWidgets([...FIRST, "notifications", "discord"], 2), DEFAULT_WIDGETS);
  same(visibleWidgets([...FIRST, "notifications", "discord", "steamFriends"], 3), DEFAULT_WIDGETS);
  // Turned off in version 5, it stays off.
  same(visibleWidgets([...FIRST, "notifications", "discord", "steamFriends"], 5), [...FIRST, "notifications", "friends"]);
  same(visibleWidgets([...FIRST, "notifications", "discord", "steamFriends", "lossless"], 5), [...FIRST, "notifications", "friends", "lossless"]);
  same(visibleWidgets(["weather"], 0), ["weather"]);
});

test("a list of this version is left alone", () => {
  same(visibleWidgets([], widgetSettingsVersion), []);
  same(visibleWidgets(["friends"], widgetSettingsVersion), ["friends"]);
  // Except the two old names, which a backup can bring back.
  same(visibleWidgets(["weather", "discord", "steamFriends"], widgetSettingsVersion), ["weather", "friends"]);
});

test("Friends takes the first of the two places", () => {
  assert.deepEqual(widgetOrderOf(["steamFriends", "weather", "discord", "news"]).slice(0, 3), ["friends", "weather", "news"]);
  assert.deepEqual(widgetOrderOf(["weather", "discord", "news", "steamFriends"]).slice(0, 3), ["weather", "friends", "news"]);
  // Discord was off: its place counts for nothing.
  assert.deepEqual(widgetOrderOf(["discord", "weather", "steamFriends", "news"], ["weather", "steamFriends"]).slice(0, 3), ["weather", "friends", "news"]);
  assert.equal(onlySteamFriends(["steamFriends"]), true);
  assert.equal(onlySteamFriends(["steamFriends", "discord"]) || onlySteamFriends(["friends"]) || onlySteamFriends(undefined), false);
  assert.deepEqual(widgetOrderOf(undefined), DEFAULT_WIDGET_ORDER);
  assert.deepEqual(widgetOrderOf(["gone", "apps"])[0], "apps");
  const all = widgetOrderOf(["opensense", "discord", "steamFriends"]);
  assert.equal(all.length, DEFAULT_WIDGET_ORDER.length);
  assert.equal(new Set(all).size, all.length);
});
