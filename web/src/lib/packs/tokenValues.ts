// Token values: what today's items could be worth after Part 2, at Korea's conversion rates
// (data/tokenConversion.ts) and Korea's prices for the new materials. Pure functions; the switch
// and the daily Korean prices live in tokenView.svelte.ts.
//
// One model, TheJungleWalrus's: every Korean price is scaled by what Superior Abidos costs here
// against Lumenter Fusion Material (the item it becomes, 1 to 1) in Korea. A bound token can't be
// sold, so it is worth the most gold it saves you at the token shop.

import { HELL_KEY_MAP } from "./data/hellRewards";
import {
  CONVERT,
  KEPT,
  KOREA_ITEMS,
  NEW_ITEM_NAMES,
  REMOVED,
  TOKEN_TRADES,
  type KoreaItem,
  type KoreaPrices,
  type NewItem,
} from "./data/tokenConversion";

/** The item whose local price anchors the whole estimate. */
export const ANCHOR_SLUG = "superior-abidos-fusion-material";

/** Days after which Korean prices are called old. */
const OLD_AFTER_DAYS = 3;
const DAY_MS = 86_400_000;

export interface TokenTradeValue {
  item: NewItem;
  count: number;
  tokens: number;
  goldPerToken: number;
  best: boolean;
}

export interface TokenUnits {
  /** Gold per single new item. */
  unit: Readonly<Record<NewItem, number>>;
  /** The three token shop trades, best first. */
  trades: TokenTradeValue[];
}

/**
 * Gold per new item, scaled to this region.
 *
 * Args:
 *   anchor: the region's Superior Abidos price (live or the user's own).
 *   korea: a full set of Korean prices.
 *
 * Returns:
 *   The unit values and the ranked token trades, or null when Superior Abidos has no price above 0
 *   (there is nothing to scale by).
 */
export function tokenUnits(anchor: number | undefined, korea: KoreaPrices): TokenUnits | null {
  if (typeof anchor !== "number" || !Number.isFinite(anchor) || anchor <= 0) return null;
  const scale = anchor / korea.items["lumenter-fusion-material"];
  const unit = Object.fromEntries(KOREA_ITEMS.map((k) => [k, korea.items[k] * scale])) as Record<NewItem, number>;
  const trades = TOKEN_TRADES.map((t) => ({ ...t, goldPerToken: (unit[t.item] * t.count) / t.tokens, best: false }));
  trades.sort((a, b) => b.goldPerToken - a.goldPerToken);
  trades[0].best = true;
  unit["exchange-token"] = trades[0].goldPerToken;
  unit.silver = 0; // silver is not valued anywhere in the app
  return { unit, trades };
}

/**
 * How an item fares in the conversion. Hell keys are "key": they are valued as opened before
 * Part 2 with the rewards kept, since Korea deleted unused ones. Anything not listed is "unknown".
 */
export type TokenFate = "converted" | "removed" | "kept" | "key" | "unknown";
export function tokenFate(slug: string): TokenFate {
  if (slug in CONVERT) return "converted";
  if (REMOVED.has(slug)) return "removed";
  if (slug in HELL_KEY_MAP) return "key";
  return KEPT.has(slug) ? "kept" : "unknown";
}

/**
 * Today's price map re-priced at the token estimate: converted items at their new item's value,
 * removed items at 0, kept items unchanged. Unknown items are left out, so they read as unpriced
 * instead of keeping today's gold. An item the user set to 0 stays 0. Never mutates the input.
 */
export function toTokenPrices(prices: Readonly<Record<string, number>>, units: TokenUnits): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [slug, gold] of Object.entries(prices)) {
    if (KEPT.has(slug)) out[slug] = gold;
    else if (REMOVED.has(slug)) out[slug] = 0;
  }
  for (const [slug, c] of Object.entries(CONVERT)) {
    out[slug] = prices[slug] === 0 ? 0 : (units.unit[c.to] * c.gives) / c.per;
  }
  return out;
}

const amount = (n: number): string => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** "7,750 tokens" for 155 taps; null for an item that does not convert. */
function becomes(slug: string, qty: number): string | null {
  const c = CONVERT[slug];
  if (!c) return null;
  const n = (qty * c.gives) / c.per;
  return `${amount(n)} ${NEW_ITEM_NAMES[c.to][n === 1 ? 0 : 1]}`;
}

/**
 * The short line under an item in Token values, e.g. "becomes 7,750 tokens".
 *
 * Args:
 *   parts: the item, or the several items one reward holds (Juice is two breaths).
 *
 * Returns:
 *   The line, or null when today's price is kept and there is nothing to say.
 */
export function tokenNote(parts: readonly { slug: string; qty: number }[]): string | null {
  const made = parts.map((p) => becomes(p.slug, p.qty)).filter((s): s is string => s !== null);
  if (made.length > 0) return `becomes ${made.join(" + ")}`;
  if (parts.length === 0) return null;
  const fate = tokenFate(parts[0].slug);
  if (fate === "removed") return "removed in Korea";
  if (fate === "key") return "if opened before Part 2";
  return fate === "unknown" ? "unknown after Part 2" : null;
}

/**
 * A pack's warning in Token values: the items whose value after Part 2 is unknown, so its total
 * leaves them out. Null when every item is counted.
 */
export function uncountedNote(slugs: Iterable<string>, nameOf: (slug: string) => string): string | null {
  const names = [...new Set(slugs)].filter((s) => tokenFate(s) === "unknown").map(nameOf);
  return names.length > 0 ? `Not counted, value after Part 2 unknown: ${names.join(", ")}.` : null;
}

/**
 * Reads the daily Korean price file (shape: `{ date, items: { slug: { average, bundle } } }`).
 *
 * Returns:
 *   The prices, or null unless the date and all five materials are sane. It is somebody else's
 *   file, so a partial or odd one is dropped whole and the built-in prices stay in use.
 */
export function parseKorea(raw: unknown): KoreaPrices | null {
  if (!raw || typeof raw !== "object") return null;
  const { date, items } = raw as { date?: unknown; items?: unknown };
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return null;
  if (!items || typeof items !== "object") return null;
  const out: Partial<Record<KoreaItem, number>> = {};
  for (const k of KOREA_ITEMS) {
    const row = (items as Record<string, unknown>)[k];
    if (!row || typeof row !== "object") return null;
    const { average, bundle } = row as { average?: unknown; bundle?: unknown };
    if (typeof average !== "number" || !Number.isFinite(average) || average <= 0 || average > 1e6) return null;
    if (bundle !== undefined && bundle !== 1) return null; // no longer a price per single item
    out[k] = average;
  }
  return { date, items: out as Record<KoreaItem, number> };
}

/** True once the Korean day `date` ended more than three days before `now`. */
export function koreaIsOld(date: string, now: number): boolean {
  return now - Date.parse(`${date}T15:00:00Z`) > OLD_AFTER_DAYS * DAY_MS;
}

/** "Dec 27" for "2026-12-27". */
export function koreaDay(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
