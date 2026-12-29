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

export interface PickerRow extends ChestCandidate {
  wealth: boolean; // Wealth +1 is on for this chest
  base: number; // the guaranteed rewards' gold, x10 with Wealth +1
  total: number | null; // chest + base; null when the chest's value is unknown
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
 *   The ranked rows. Chests of unknown value come last and are never the best pick; neither is a
 *   chest that adds nothing over the guaranteed rewards.
 */
export function pickerRows(floor: FloorBreakdown, wealth: Readonly<Record<string, boolean>> = {}): PickerRow[] {
  const rows = floor.candidates.map((c): PickerRow => {
    const on = wealth[c.column] === true && floor.base > 0 && !c.unknown;
    const base = on ? floor.base * WEALTH_BASE_MULT : floor.base;
    return { ...c, wealth: on, base, total: c.unknown ? null : c.gold + base, best: false, close: false };
  });
  rows.sort((a, b) => (b.total ?? -1) - (a.total ?? -1));
  const top = rows[0]?.total ?? 0;
  if (top > floor.base) {
    rows[0].best = true;
    for (const r of rows.slice(1)) r.close = r.total !== null && r.total > floor.base && r.total >= CLOSE * top;
  }
  return rows;
}
