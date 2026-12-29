// What each item turns into when Part 2 arrives, at the conversion rates Korea used (December
// 2026). Global has only announced "a set ratio", so everything here is Korea's rate, not a
// promise for NA/EU. Source: the 186-row table in TheJungleWalrus's cash-shop build of 2026-12-28,
// which cites Korea's patch notes per row; a copy is in docs/part2-impact. Data only: the math is
// in tokenValues.ts.
//
// Rates are the CHARACTER-BOUND ones, the lowest: key rewards are character-bound, and we don't know
// each pack item's binding (tradable leapstones and honing books, and tradable or roster-bound shard
// pouches, give twice the tokens). An item in none of the lists below counts as
// unknown, never at today's price; test/tokenValues.test.ts fails when a pack or shop item is
// missing from all of them.

import { RELIC_ENGRAVING_SLUGS } from "./constants";

/** The items the old materials become. */
export type NewItem =
  | "destruction-stone-of-life"
  | "guardian-stone-of-life"
  | "lumenter-fusion-material"
  | "great-ember"
  | "great-needle"
  | "exchange-token"
  | "silver";

/** Display names, singular and plural. */
export const NEW_ITEM_NAMES: Readonly<Record<NewItem, readonly [one: string, many: string]>> = {
  "destruction-stone-of-life": ["Destruction Stone of Life", "Destruction Stones of Life"],
  "guardian-stone-of-life": ["Guardian Stone of Life", "Guardian Stones of Life"],
  "lumenter-fusion-material": ["Lumenter Fusion Material", "Lumenter Fusion Material"],
  "great-ember": ["Great Ember", "Great Embers"],
  "great-needle": ["Great Needle", "Great Needles"],
  "exchange-token": ["token", "tokens"],
  silver: ["Silver", "Silver"],
};

/** `per` of the old item become `gives` of the new one. */
export interface Conversion {
  to: NewItem;
  gives: number;
  per: number;
}

const tokens = (gives: number, per = 1): Conversion => ({ to: "exchange-token", gives, per });
const one = (to: NewItem, per: number): Conversion => ({ to, gives: 1, per });

export const CONVERT: Readonly<Record<string, Conversion>> = {
  "destiny-crystallized-destruction-stone": one("destruction-stone-of-life", 5),
  "destiny-destruction-stone": one("destruction-stone-of-life", 25),
  "destiny-crystallized-guardian-stone": one("guardian-stone-of-life", 5),
  "destiny-guardian-stone": one("guardian-stone-of-life", 25),
  "superior-abidos-fusion-material": one("lumenter-fusion-material", 1),
  "abidos-fusion-material": one("lumenter-fusion-material", 5),
  "lavas-breath": one("great-ember", 1),
  "glaciers-breath": one("great-needle", 1),
  "great-destiny-leapstone": tokens(1),
  "destiny-leapstone": tokens(2, 10),
  // In Token values every pack line on this slug comes out of a shard pouch: Korea gave 3 / 6 / 9 tokens for the
  // S / M / L pouches (1,000 / 2,000 / 3,000 shards). Loose shards have no published rate, so the
  // hell key shard columns are handled in TOKEN_COLUMNS instead.
  "destiny-shard": tokens(3, 1000),
  "destiny-shard-pouch-s": tokens(3),
  "destiny-shard-pouch-m": tokens(6),
  "destiny-shard-pouch-l": tokens(9),
  "artisans-metallurgy-level-1": tokens(1),
  "artisans-metallurgy-level-2": tokens(1),
  "artisans-metallurgy-level-3": tokens(1),
  "artisans-metallurgy-level-4": tokens(1),
  "artisans-tailoring-level-1": tokens(1),
  "artisans-tailoring-level-2": tokens(1),
  "artisans-tailoring-level-3": tokens(1),
  "artisans-tailoring-level-4": tokens(1),
  "metallurgy-hellfire-11-14": tokens(50),
  "metallurgy-hellfire-15-18": tokens(2),
  "metallurgy-hellfire-19-20": tokens(25),
  "tailoring-hellfire-11-14": tokens(50),
  "tailoring-hellfire-15-18": tokens(1),
  "tailoring-hellfire-19-20": tokens(10),
  "enhanced-metallurgy-hellfire-19-20": tokens(500),
  "enhanced-tailoring-hellfire-19-20": tokens(375),
  "ebony-cube-1st-unlock": tokens(400),
  "ebony-cube-2nd-unlock": tokens(500),
  "ebony-cube-3rd-unlock": tokens(600),
  "ebony-cube-4th-unlock": tokens(1200),
  // Special-hone taps: the leapstone behind each "Free taps" reward (tapPrices.ts pseudo-slugs).
  "special-hone-tap-transferred": tokens(50),
  "special-hone-tap-circulated": tokens(10),
  "stone-of-soaring-engraving-setting-kit": { to: "silver", gives: 10, per: 1 },
  "honor-shard-pouch-l": { to: "silver", gives: 1500, per: 1 },
};

/** Deleted in Korea: worth 0. */
export const REMOVED: ReadonlySet<string> = new Set([
  "elysian-attempt-plus-1",
  "aura-of-resonance-recov-brew-30d",
  "aura-of-resonance-recovery-brew",
  "rest-bonus-recovery-brew-30d",
  "rest-bonus-recovery-brew",
  "crystallized-destruction-stone",
  "crystallized-guardian-stone",
  "destruction-stone",
  "destruction-stone-fragment",
  "guardian-stone",
  "guardian-stone-fragment",
  "refined-obliteration-stone",
  "refined-protection-stone",
  "harmony-leapstone",
  "honor-leapstone",
  "great-honor-leapstone",
  "marvelous-honor-leapstone",
  "radiant-honor-leapstone",
  "oreha-fusion-material",
  "prime-oreha-fusion-material",
  "solar-grace",
  "solar-blessing",
  "solar-protection",
  "moon-s-breath",
]);

/** Carries on (or has no Korean price to replace it with), so today's price is kept. */
export const KEPT: ReadonlySet<string> = new Set([
  "gold",
  "blue-crystal",
  "pheon",
  "astrogem-processing-reset-ticket",
  "epic-astrogem",
  "epic-astrogem-selected",
  "rare-epic-astrogem",
  "fixed-epic-astrogem-selection",
  "ancient-core-random-selection-chest",
  "lv-1-gem",
  "lv-2-gem",
  "lv-3-gem",
  "lv-3-blazing-gem",
  "lv-3-doomfire-gem",
  "lv-8-gem",
  "azenas-blessing-28d",
  "joyful-legendary-epic-card-pack",
  "relic-combat-engraving-recipe",
  "sidereal-energy",
  "atropine-potion-bound",
  "stimulant-bound",
  "splendid-dark-grenade-bound",
  "splendid-elemental-hp-potion-bound",
  "splendid-sacred-bomb-bound",
  "splendid-sacred-charm-bound",
  ...RELIC_ENGRAVING_SLUGS,
]);

/**
 * Hell key reward columns that are not one priced item, so the engine would otherwise value them
 * by a flat number or the pheon rule. "unknown" = Korea's rate is unknown or buys nothing sellable
 * (shown as Unknown, counted as 0 in a key's average); "silver" and "removed" are really worth 0.
 */
export const TOKEN_COLUMNS: Readonly<Record<string, { fate: "unknown" | "silver" | "removed"; note: string }>> = {
  Karma: { fate: "unknown", note: "becomes a different kind of token, which buys nothing you can sell" },
  "Karma/Quality": { fate: "unknown", note: "becomes a different kind of token, which buys nothing you can sell" },
  Bracelets: { fate: "unknown", note: "no clear value in Korea" },
  Shards: { fate: "unknown", note: "no known rate for loose shards" },
  "Base shards": { fate: "unknown", note: "no known rate for loose shards" },
  "Ability stones": { fate: "silver", note: "each becomes 10 Silver" },
  "Elysian ticket": { fate: "removed", note: "removed in Korea" },
};

/** The bound-token shop: `tokens` buy `count` of `item`. The best of the three sets a token's value. */
export const TOKEN_TRADES: readonly { item: NewItem; count: number; tokens: number }[] = [
  { item: "destruction-stone-of-life", count: 3, tokens: 10 },
  { item: "guardian-stone-of-life", count: 30, tokens: 10 },
  { item: "lumenter-fusion-material", count: 1, tokens: 20 },
];

/** The new materials with a Korean market price the estimate needs. */
export type KoreaItem = Exclude<NewItem, "exchange-token" | "silver">;
export const KOREA_ITEMS: readonly KoreaItem[] = [
  "destruction-stone-of-life",
  "guardian-stone-of-life",
  "lumenter-fusion-material",
  "great-ember",
  "great-needle",
];

/** Korean average trade prices for one full day, gold per single item. */
export interface KoreaPrices {
  date: string; // YYYY-MM-DD, the day the averages cover
  items: Readonly<Record<KoreaItem, number>>;
}

/** Used until the daily file loads, and whenever it can't be read. */
export const KOREA_FALLBACK: KoreaPrices = {
  date: "2026-12-27",
  items: {
    "destruction-stone-of-life": 35.5,
    "guardian-stone-of-life": 4.1,
    "lumenter-fusion-material": 131.3,
    "great-ember": 524.4,
    "great-needle": 325.2,
  },
};
