// Expected-value (EV) engine for hell/netherworld keys and ebony cubes.
// Faithful reimplementation of TheJungleWalrus's verified math: per-floor best-of-3
// chest pick (with a small epic-rarity blend onto best-of-4), weighted by
// P(floor | rarity) and summed across floors, then renormalized. Every chest present on a
// floor counts as an offer in that pick, even at 0 gold (TJW 2026-10-21, adopted 2026-10-25).
// Ability stones are 0 gold unless the opt-in Include pheons setting values them at 9 pheons
// each (`opts.includePheons`, threaded through columnPrice / chestVal / the key functions).
// The ALGORITHM was independently verified to reproduce his live /math values exactly. The
// VALUES deliberately diverge from his: live-priced Free taps (his are a flat 1000), Engravings
// at 0 (his are a flat 1000) and the sekwahar datamine tables. Juice is priced the same way in
// both engines since his 2026-08-12 build (1 lavas + 3 glaciers), so zeroing juice reproduces
// only his pre-2026-08-12 captures; see test/ev.test.ts for the history.

import {
  HELL_TIERS,
  PROBABILITIES,
  HELL_KEY_MAP,
  COLUMN_VALUATION,
  SKIP_COLUMNS,
  EV_CONSTANTS,
} from "./data/hellRewards";
import { CUBE_REWARDS, CUBE_MAP } from "./data/cube";
import { RELIC_ENGRAVING_SLUGS, BC_COSTS } from "./data/constants";
import { TOKEN_COLUMNS } from "./data/tokenConversion";
import { tokenFate, tokenNote } from "./tokenValues";
import type { HellTier, ColumnVal } from "./data/types";

const { h, topK, astrogem } = EV_CONSTANTS;

// Base-reward columns valued separately from the best-of-k chest pick.
const BASE_COLUMNS = [
  "Base red stones",
  "Base blue stones",
  "Base leapstones",
  "Base shards",
];

/** Integer binomial coefficient C(n, k). */
export function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  k = Math.min(k, n - k);
  let result = 1;
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1);
  }
  return Math.round(result);
}

/**
 * Expected value of the BEST chest when opening k of arr.length chests.
 * arr must be DESC-sorted. Closed form: sum over the position o (0-indexed) of the
 * max, weighted by the number of size-k subsets whose max sits at o.
 */
export function G(arr: number[], k: number): number {
  if (arr.length === 0 || k <= 0) return 0;
  if (k >= arr.length) return arr[0];
  const r = binomial(arr.length, k);
  let sum = 0;
  for (let o = 0; o <= arr.length - k; o++) {
    sum += (arr[o] * binomial(arr.length - o - 1, k - 1)) / r;
  }
  return sum;
}

/** Valuation options shared by the column, chest and key functions. */
export interface ColumnOpts {
  /** Value pheon-denominated columns (Ability stones) instead of counting them as 0. */
  includePheons?: boolean;
  /**
   * The prices are Token values (tokenValues.ts): columns in TOKEN_COLUMNS count as 0 instead of
   * their flat or pheon value, no fallback price applies, and notes say what each chest becomes.
   */
  tokens?: boolean;
}

/**
 * Gold per pheon: the pheon price in the map (a user override, or the BC-store injection in
 * buildPriceMap), else 8.5 Blue Crystals at the blue-crystal price. 0 unless finite and > 0.
 */
export function pheonGold(prices: Record<string, number>): number {
  const x = prices["pheon"] ?? BC_COSTS.pheon * (prices["blue-crystal"] ?? 0);
  return Number.isFinite(x) && x > 0 ? x : 0;
}

/** Per-unit gold value of a tradable column at the given prices (tier-scoped when given). */
export function columnPrice(
  column: string,
  prices: Record<string, number>,
  tier?: HellTier,
  opts?: ColumnOpts,
): number {
  const c = colVal(column, tier);
  if (!c || (opts?.tokens && column in TOKEN_COLUMNS)) return 0;
  if (c.flat !== undefined) return c.flat;
  if (c.pheons !== undefined) return opts?.includePheons ? c.pheons * pheonGold(prices) : 0;
  if (c.untradable) return 0;
  const slug = c.slug ?? c.slug1730;
  // The fallbacks are gold prices of today's mats, so they never stand in for a token value.
  const fb = opts?.tokens ? 0 : (c.fallback ?? c.fallback1730 ?? 0);
  if (!slug) return 0;
  return prices[slug] ?? fb;
}

/**
 * Per-unit gold value of a Juice chest unit: 1 Lava's Breath + 3 Glacier's Breath (the 1:3
 * ratio holds on every floor of every tier; fallbacks match cubeEv's). Priced on ALL tiers
 * (user 2026-07-30). TJW left Juice unvalued until his 2026-08-12 build and has priced it the
 * same way since.
 */
export function juiceUnitPrice(prices: Record<string, number>): number {
  return (prices["lavas-breath"] ?? 400) + 3 * (prices["glaciers-breath"] ?? 200);
}

/** A column's valuation: the tier's override if it has one, else the global map. */
function colVal(column: string, tier?: HellTier): ColumnVal | undefined {
  return tier?.valuation?.[column] ?? COLUMN_VALUATION[column];
}

/**
 * The Stones pick-one: a stack of red (Destruction) stones OR 3x that many blue (Guardian)
 * stones, whichever is worth more. `red` says which side won (ties go to red), so the
 * breakdown can label the pick; `gold` is the raw max (callers guard non-finite).
 */
function stonesPick(
  qty: number,
  prices: Record<string, number>,
  tier?: HellTier,
): { gold: number; red: boolean } {
  const red = qty * columnPrice("Stones", prices, tier);
  const blue = qty * 3 * columnPrice("Base blue stones", prices, tier);
  const gold = Math.max(red, blue);
  return { gold, red: gold === red };
}

/** Gold value of one chest cell (a quantity, an astrogem "a|b|c" string, or Stones). */
export function chestVal(
  column: string,
  cellValue: number | string,
  prices: Record<string, number>,
  tier?: HellTier,
  opts?: ColumnOpts,
): number {
  if (opts?.tokens && column in TOKEN_COLUMNS) return 0;
  const mp = colVal(column, tier)?.maxPair;
  if (mp && typeof cellValue === "string" && cellValue.includes("|")) {
    const [a, b] = cellValue.split("|").map(Number);
    const x = Math.max(a * mp[0], b * mp[1]);
    return Number.isFinite(x) ? x : 0;
  }
  if (typeof cellValue === "string" && cellValue.includes("|")) {
    const [a, b, c] = cellValue.split("|").map(Number);
    return a * astrogem.uncommon + b * astrogem.rare + c * astrogem.epic;
  }
  const qty = Number(cellValue);
  if (column === "Juice") {
    const x = qty * juiceUnitPrice(prices);
    return Number.isFinite(x) ? x : 0;
  }
  if (column === "Stones") {
    const x = stonesPick(qty, prices, tier).gold;
    return Number.isFinite(x) ? x : 0;
  }
  const x = qty * columnPrice(column, prices, tier, opts);
  return Number.isFinite(x) ? x : 0;
}

/** One priced item inside a chest or base reward. */
export interface RewardPart {
  slug: string;
  qty: number;
}

/**
 * Display quantity, contents and explanatory note for one chest cell. `note` is non-null only
 * where the cell's gold is not "qty x one item": the Stones pick side, the Juice pair, the karma
 * side of a pick-one cell, and the rarity split of an astrogem cell. `qty` counts the items
 * actually taken (the karma side of a pick-one, the sum of an astrogem split). `parts` lists the
 * priced items inside, empty where the column is not a priced item.
 */
function chestLabel(
  column: string,
  cellValue: number | string,
  prices: Record<string, number>,
  tier?: HellTier,
): { qty: number; note: string | null; parts: RewardPart[] } {
  if (typeof cellValue === "string" && cellValue.includes("|")) {
    const parts = cellValue.split("|").map(Number);
    // Pick-one pair ("Karma/Quality"): the karma side is the first part and always wins,
    // since the quality side is valued 0 (see COLUMN_VALUATION).
    if (colVal(column, tier)?.maxPair) return { qty: parts[0], note: "Karma side", parts: [] };
    const [a, b, c] = parts;
    const split = [[a, "Uncommon"], [b, "Rare"], [c, "Epic"]] as const;
    return { qty: a + b + c, note: split.filter(([n]) => n > 0).map(([n, r]) => `${n} ${r}`).join(", "), parts: [] };
  }
  const qty = Number(cellValue);
  if (column === "Juice") {
    const parts = [
      { slug: "lavas-breath", qty },
      { slug: "glaciers-breath", qty: qty * 3 },
    ];
    return { qty, note: `${qty} Lava's + ${qty * 3} Glacier's`, parts };
  }
  const slugOf = (col: string): string | undefined => {
    const c = colVal(col, tier);
    return c?.slug ?? c?.slug1730;
  };
  if (column === "Stones") {
    const { red } = stonesPick(qty, prices, tier);
    const slug = slugOf(red ? "Stones" : "Base blue stones");
    const picked = red ? qty : qty * 3; // the blue side gives three times as many stones
    const parts = slug ? [{ slug, qty: picked }] : [];
    return { qty: picked, note: `Pick ${red ? "Destruction (Red)" : "Guardian (Blue)"}`, parts };
  }
  const slug = slugOf(column);
  return { qty, note: null, parts: slug ? [{ slug, qty }] : [] };
}

/** Why a chest offer is worth 0 gold, for the floor picker: pheons switched off, or no value. */
function zeroNote(column: string, tier?: HellTier, opts?: ColumnOpts): string {
  return colVal(column, tier)?.pheons !== undefined && !opts?.includePheons ? "Pheons excluded" : "No gold value";
}

/** A chest's note in Token values: what it becomes, or why it has no value. */
function tokenChestNote(column: string, label: { note: string | null; parts: RewardPart[] }): string | null {
  if (column in TOKEN_COLUMNS) return TOKEN_COLUMNS[column].note;
  const made = tokenNote(label.parts);
  if (!made) return label.note;
  return column === "Stones" ? `${label.note}: ${made}` : made;
}

/** One guaranteed base reward of a floor. */
export interface BaseLine {
  column: string;
  slug: string | null;
  qty: number;
  gold: number;
  unknown: boolean; // Token values only: left out because its rate is unknown
}

/** The four base-reward columns of one floor, each with its gold (tier-scoped when given). */
export function baseLines(
  floorRewards: Record<string, number | string>,
  prices: Record<string, number>,
  tier?: HellTier,
  opts?: ColumnOpts,
): BaseLine[] {
  const out: BaseLine[] = [];
  for (const column of BASE_COLUMNS) {
    const qty = floorRewards[column];
    if (typeof qty !== "number") continue;
    const c = colVal(column, tier);
    out.push({
      column,
      slug: c?.slug ?? c?.slug1730 ?? null,
      qty,
      gold: qty * columnPrice(column, prices, tier, opts),
      unknown: !!opts?.tokens && TOKEN_COLUMNS[column]?.fate === "unknown",
    });
  }
  return out;
}

/** Gold value of the four base-reward columns for one floor (tier-scoped when given). */
export function baseGold(
  floorRewards: Record<string, number | string>,
  prices: Record<string, number>,
  tier?: HellTier,
  opts?: ColumnOpts,
): number {
  return baseLines(floorRewards, prices, tier, opts).reduce((sum, l) => sum + l.gold, 0);
}

export interface ChestCandidate {
  column: string; // reward column (the chest's name in the tables)
  qty: number; // items taken from the cell
  gold: number; // the cell's gold value, exactly as fed to G()
  unit: number | null; // gold per counted item; null for a mixed cell (a random astrogem split)
  note: string | null; // how the gold was reached when it is not "qty x one item", or why it is 0
  parts: RewardPart[]; // the priced items inside, empty where the column is not a priced item
  unknown: boolean; // Token values only: Korea's rate is unknown, so gold is 0 but not "worthless"
}

export interface FloorBreakdown {
  range: string;
  p: number; // P(floor | rarity)
  bestPick: number; // best-of-k chest pick value
  base: number; // base-reward gold
  baseLines: BaseLine[]; // what the base gold is made of; empty on Netherworld tiers
  floorTotal: number; // bestPick + base (per-floor value before weighting)
  contribution: number; // floorTotal * p, before renormalization
  candidates: ChestCandidate[]; // every chest present on the floor, 0-gold included, DESC by gold
}

export interface ColumnPrice {
  column: string;
  slug: string | null;
  perUnit: number;
  // "override" is never produced here: the Hell Key tab tags user-overridden slugs itself.
  // "exchange" / "excluded": a pheon-valued column with Include pheons on / off.
  // "token" / "unknown" / "removed": Token values only (converted, no known rate, worth nothing).
  source: "live" | "fallback" | "flat" | "untradable" | "override" | "exchange" | "excluded" | "token" | "unknown" | "removed" | "silver" | "—";
}

export interface HellKeyBreakdownOpts extends ColumnOpts {
  /** Weight the floors by this rarity column instead of the key's own rarity (what-if view). */
  rarity?: string;
}

export interface HellKeyBreakdown {
  slug: string;
  ev: number; // renormalized expected value (not rounded)
  sump: number; // total probability mass (renormalization divisor)
  rarityTier: string; // the key's own rarity
  effectiveRarity: string; // the rarity column actually weighted (opts.rarity when supported)
  rarityClamped: boolean; // true when opts.rarity was asked for but the tier has no such column
  tierLabel: string;
  floors: FloorBreakdown[];
}

/**
 * Full per-floor breakdown of a hell/netherworld key's EV (drives the "Hell Key math" view).
 * Each floor's best-of-3 (blended with best-of-4 at weight h) chest pick plus base rewards,
 * weighted by P(floor | rarity); the EV is the renormalized sum. `opts.rarity` re-weights the
 * floors for the rarity what-if; without it every number matches the key's own rarity.
 * `opts.includePheons` values Ability stones at 9 pheons each (else 0). `opts.tokens` reads the
 * prices as Token values (see ColumnOpts).
 */
export function hellKeyBreakdown(
  slug: string,
  prices: Record<string, number>,
  opts?: HellKeyBreakdownOpts,
): HellKeyBreakdown | null {
  const m = HELL_KEY_MAP[slug];
  if (!m) return null;
  const tier = HELL_TIERS[m.tierLabel];
  const probs = PROBABILITIES[m.probKey as keyof typeof PROBABILITIES];
  // A rarity is supported only if the tier's probability rows carry that column as an own numeric
  // field (Netherworld tables have Rare/Epic/Legendary only); anything else, including the row's
  // own "range" string and inherited keys like "toString", falls back to the key's own rarity.
  const requested = opts?.rarity;
  const supported =
    requested !== undefined &&
    probs.length > 0 &&
    Object.prototype.hasOwnProperty.call(probs[0], requested) &&
    typeof probs[0][requested] === "number";
  const effectiveRarity = supported ? requested! : m.rarityTier;
  const rarityClamped = requested !== undefined && !supported;
  const floors: FloorBreakdown[] = [];
  let g = 0;
  let sump = 0;
  for (let i = 0; i < probs.length; i++) {
    const floorRange = probs[i].range;
    const rewards = tier.floors[floorRange];
    const p = Number(probs[i][effectiveRarity]) || 0;
    sump += p;
    const candidates: ChestCandidate[] = [];
    for (const column of tier.columns) {
      if (SKIP_COLUMNS.has(column)) continue;
      // Every chest PRESENT on the floor is an offer in the best-of-k pick, even one worth
      // 0 gold (untradable, unpriced, or Ability stones with pheons excluded): it still takes
      // one of the offered slots, which dilutes G. Only an absent cell is skipped. TJW's rule
      // since 2026-10-21 (his guard `== null || === ""`, so an explicit 0 cell counts too),
      // adopted 2026-10-25; it replaces the earlier positive-gold-only pool.
      const cell = rewards[column];
      if (cell === undefined || cell === null || cell === "") continue;
      const v = chestVal(column, cell, prices, tier, opts);
      const label = chestLabel(column, cell, prices, tier);
      const own = opts?.tokens ? tokenChestNote(column, label) : label.note;
      const note = v === 0 && own === null ? zeroNote(column, tier, opts) : own;
      const mixed = typeof cell === "string" && cell.includes("|") && !colVal(column, tier)?.maxPair;
      candidates.push({
        column,
        qty: label.qty,
        gold: v,
        unit: mixed || label.qty === 0 ? null : v / label.qty,
        note,
        parts: label.parts,
        unknown: !!opts?.tokens && TOKEN_COLUMNS[column]?.fate === "unknown",
      });
    }
    candidates.sort((x, y) => y.gold - x.gold);
    const golds = candidates.map((c) => c.gold);
    const bestPick = (1 - h) * G(golds, topK) + h * G(golds, topK + 1);
    const lines = baseLines(rewards, prices, tier, opts);
    const base = lines.reduce((sum, l) => sum + l.gold, 0);
    const floorTotal = bestPick + base;
    floors.push({
      range: floorRange,
      p,
      bestPick,
      base,
      baseLines: lines,
      floorTotal,
      contribution: floorTotal * p,
      candidates,
    });
    g += floorTotal * p;
  }
  const ev = Math.abs(sump - 1) > 0.001 ? g / sump : g;
  return { slug, ev, sump, rarityTier: m.rarityTier, effectiveRarity, rarityClamped, tierLabel: m.tierLabel, floors };
}

/** The per-unit price (and its source) used for each priced reward column — the "prices used" table. */
export function hellKeyColumnPrices(
  slug: string,
  prices: Record<string, number>,
  opts?: ColumnOpts,
): ColumnPrice[] {
  const m = HELL_KEY_MAP[slug];
  if (!m) return [];
  const tier = HELL_TIERS[m.tierLabel];
  const out: ColumnPrice[] = [];
  for (const column of tier.columns) {
    if (SKIP_COLUMNS.has(column)) continue;
    if (opts?.tokens && column in TOKEN_COLUMNS) {
      out.push({ column, slug: null, perUnit: 0, source: TOKEN_COLUMNS[column].fate });
      continue;
    }
    if (column === "Juice") {
      const live = prices["lavas-breath"] !== undefined && prices["glaciers-breath"] !== undefined;
      out.push({
        column,
        slug: "lavas-breath + 3x glaciers-breath",
        perUnit: juiceUnitPrice(prices),
        source: opts?.tokens ? "token" : live ? "live" : "fallback",
      });
      continue;
    }
    const c = colVal(column, tier);
    if (!c) continue; // e.g. astrogem columns are valued by constants, not a price
    if (c.flat !== undefined) {
      out.push({ column, slug: null, perUnit: c.flat, source: "flat" });
    } else if (c.maxPair) {
      // Pick-one pair: show the winning side's per-unit (quality side is valued 0).
      out.push({ column, slug: null, perUnit: Math.max(c.maxPair[0], c.maxPair[1]), source: "flat" });
    } else if (c.pheons !== undefined) {
      // Opt-in pheon column (Ability stones): excluded when off; when on, priced off the pheon
      // price, or the existing no-data source when there is no exchange rate or pheon price.
      const perPheon = pheonGold(prices);
      out.push(
        !opts?.includePheons
          ? { column, slug: "pheon", perUnit: 0, source: "excluded" }
          : { column, slug: "pheon", perUnit: c.pheons * perPheon, source: perPheon > 0 ? "exchange" : "—" },
      );
    } else if (c.untradable) {
      out.push({ column, slug: null, perUnit: 0, source: "untradable" });
    } else {
      const s = c.slug ?? c.slug1730 ?? null;
      const fb = c.fallback ?? c.fallback1730;
      const converts = !!opts?.tokens && s !== null && tokenFate(s) === "converted";
      const source: ColumnPrice["source"] = converts ? "token" : s && prices[s] !== undefined ? "live" : fb !== undefined ? "fallback" : "—";
      out.push({ column, slug: s, perUnit: columnPrice(column, prices, tier, opts), source });
    }
  }
  return out;
}

/**
 * EV of one of the 4 hell/netherworld keys, in gold. Not rounded; callers round for display.
 * Delegates to hellKeyBreakdown so the math has a single source of truth.
 */
export function hellKeyEv(slug: string, prices: Record<string, number>, opts?: ColumnOpts): number {
  return hellKeyBreakdown(slug, prices, opts)?.ev ?? 0;
}

/** EV of an ebony-cube unlock, in gold. Rounded. */
export function cubeEv(
  slug: string,
  prices: Record<string, number>,
): number {
  const row = CUBE_REWARDS[CUBE_MAP[slug]];
  if (!row) return 0;
  return Math.round(
    row.lv2Gems * (prices["lv-2-gem"] ?? 500) +
      row.leapstones * (prices["great-destiny-leapstone"] ?? 107) +
      row.blueJuice * (prices["glaciers-breath"] ?? 200) +
      row.redJuice * (prices["lavas-breath"] ?? 400),
  );
}

/** Value of the relic combat engraving recipe: the priciest of the 23 engravings. */
export function relicRecipe(prices: Record<string, number>): number {
  return Math.max(0, ...RELIC_ENGRAVING_SLUGS.map((s) => prices[s] ?? 0));
}
