// The Hell rewards page's model: the keys you can pick, and one floor's chests ranked with the
// Wealth +1 buttons applied. Pure; the page state is in hellPick.svelte.ts.

import { HELL_KEY_MAP, HELL_TIERS, PROBABILITIES, WEALTH_BASE_MULT } from "./data/hellRewards";
import type { ChestCandidate, FloorBreakdown } from "./ev";

export interface KeyOption {
  slug: string; // the key whose reward table and floor odds are used
  label: string;
  ilvl: number;
  rarities: string[]; // the rarities this key's odds table covers, lowest first
}

const KIND: Record<string, string> = {
  Destiny: "Hell Key",
  Flame: "Netherworld Flame Key",
  Frost: "Netherworld Frost Key",
};

/** One option per item level and kind, newest first (the epic slugs share their sibling's table). */
export const KEY_OPTIONS: readonly KeyOption[] = Object.entries(HELL_KEY_MAP)
  .filter(([slug]) => !slug.endsWith("-epic"))
  .map(([slug, m]) => {
    const { ilvl } = HELL_TIERS[m.tierLabel];
    const odds = PROBABILITIES[m.probKey as keyof typeof PROBABILITIES][0];
    return { slug, ilvl, label: `${ilvl} ${KIND[m.probKey]}`, rarities: Object.keys(odds).filter((k) => k !== "range") };
  });

/** The option covering a key slug (an epic slug maps to its sibling), or undefined. */
export function keyOption(slug: string): KeyOption | undefined {
  return KEY_OPTIONS.find((o) => o.slug === slug.replace(/-epic$/, ""));
}

/** One floor of one key, as the Hell rewards page is asked to open it. */
export interface FloorPick {
  slug: string;
  rarity: string;
  floor: string; // the range as the odds tables write it, e.g. "80 - 89"
}

const compact = (range: string): string => range.replace(/ /g, "");

/** The address of one floor on Hell rewards, without the base path, so a link works in a new tab. */
export function floorLink({ slug, rarity, floor }: FloorPick): string {
  return `/hell-rewards?${new URLSearchParams({ key: slug, rarity, floor: compact(floor) })}`;
}

/** Reads a floorLink's query, or null unless it names a real key, rarity and floor of that key. */
export function readFloorLink(query: URLSearchParams): FloorPick | null {
  const option = keyOption(query.get("key") ?? "");
  const rarity = query.get("rarity") ?? "";
  if (!option?.rarities.includes(rarity)) return null;
  const odds = PROBABILITIES[HELL_KEY_MAP[option.slug].probKey as keyof typeof PROBABILITIES];
  const floor = odds.find((o) => compact(String(o.range)) === query.get("floor"))?.range;
  return floor === undefined ? null : { slug: option.slug, rarity, floor: String(floor) };
}

/**
 * Chests that hold something useful you can't sell. Key averages count them as 0 gold (DECISIONS
 * 2026-10-25), but on a page that says which chest to take, a 0 would read as "worthless": they are
 * listed without a rank instead. Only Netherworld keys have them.
 */
export const UNRANKED: ReadonlySet<string> = new Set(["Lv. 8 Gems", "Engravings", "Cards"]);

export interface PickerRow extends ChestCandidate {
  unranked: boolean; // holds something you can't sell, so it has no total (UNRANKED)
  wealth: boolean; // Wealth +1 is on for this chest
  base: number; // the guaranteed rewards' gold, x10 with Wealth +1
  total: number | null; // chest + base; null when the chest is unranked or its value is unknown
  best: boolean;
  close: boolean; // within 5% of the best pick: near enough that a price move could swap them
}

const CLOSE = 0.95;

/**
 * One floor's chests, most valuable first.
 *
 * Args:
 *   floor: the floor's breakdown (ev.ts hellKeyBreakdown).
 *   wealth: chest column -> true for each chest with Wealth +1. In game the buff lands on a single
 *     chest and multiplies only that chest's guaranteed rewards by 10, so it can change the order.
 *
 * Returns:
 *   The ranked rows, then the unranked ones, then those of unknown value. Neither of the last two is
 *   ever the best pick, nor is a chest that adds nothing over the guaranteed rewards.
 */
export function pickerRows(floor: FloorBreakdown, wealth: Readonly<Record<string, boolean>> = {}): PickerRow[] {
  const rows = floor.candidates.map((c): PickerRow => {
    const on = wealth[c.column] === true && floor.base > 0 && !c.unknown;
    const base = on ? floor.base * WEALTH_BASE_MULT : floor.base;
    const unranked = !c.unknown && UNRANKED.has(c.column);
    return { ...c, unranked, wealth: on, base, total: c.unknown || unranked ? null : c.gold + base, best: false, close: false };
  });
  const order = (r: PickerRow): number => r.total ?? (r.unranked ? -1 : -2);
  rows.sort((a, b) => order(b) - order(a));
  const top = rows[0]?.total ?? 0;
  if (top > floor.base) {
    rows[0].best = true;
    for (const r of rows.slice(1)) r.close = r.total !== null && r.total > floor.base && r.total >= CLOSE * top;
  }
  return rows;
}
