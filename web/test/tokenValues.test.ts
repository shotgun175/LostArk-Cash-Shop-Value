import { describe, it, expect } from "vitest";
import { CONVERT, KEPT, KOREA_FALLBACK, KOREA_ITEMS, REMOVED, TOKEN_COLUMNS } from "../src/lib/packs/data/tokenConversion";
import { koreaIsOld, parseKorea, tokenFate, tokenNote, tokenUnits, toTokenPrices, uncountedNote } from "../src/lib/packs/tokenValues";
import { RESOLVER } from "../src/lib/packs/data/resolver";
import { MARIS_WARES } from "../src/lib/packs/data/marisShop";
import { HELL_KEY_MAP, HELL_TIERS } from "../src/lib/packs/data/hellRewards";
import { buildPriceMap } from "../src/lib/packs/priceMap";
import { hellKeyBreakdown } from "../src/lib/packs/ev";
import { PACKS } from "../src/lib/packs/data/packs";
import { packValue } from "../src/lib/packs/packValue";
import { displayName } from "../src/lib/catalog";
import fixture from "./fixtures/tjw-nae-prices.json";

const NAE = fixture.prices as Record<string, number>;
const KR = KOREA_FALLBACK;
/** Superior Abidos at 160, TJW's EU price in the captures below. */
const units = tokenUnits(160, KR)!;

describe("tokenUnits", () => {
  it("scales every Korean price by Superior Abidos over Lumenter", () => {
    expect(units.unit["lumenter-fusion-material"]).toBeCloseTo(160, 9);
    expect(units.unit["great-ember"]).toBeCloseTo((524.4 * 160) / 131.3, 9);
  });

  it("values a bound token at the best token shop trade", () => {
    // 10 tokens -> 30 Guardian Stones of Life beats 3 Destruction Stones or half a Lumenter here.
    expect(units.trades.map((t) => t.item)).toEqual(["guardian-stone-of-life", "destruction-stone-of-life", "lumenter-fusion-material"]);
    expect(units.trades.map((t) => t.best)).toEqual([true, false, false]);
    expect(units.unit["exchange-token"]).toBeCloseTo((30 * 4.1 * 160) / 131.3 / 10, 9);
  });

  it("has no estimate without a Superior Abidos price above 0", () => {
    for (const bad of [undefined, 0, -1, NaN, Infinity]) expect(tokenUnits(bad, KR)).toBeNull();
  });
});

// TheJungleWalrus's own picker, EU Central, 1750 Hell Key, floor 50-59, Token values, captured
// 2026-12-28 with Superior Abidos at 160 and the same Korean prices as KOREA_FALLBACK.
describe("matches TJW's picker", () => {
  const map = buildPriceMap({ ...NAE, "superior-abidos-fusion-material": 160 }, { tokens: units });
  const floor = hellKeyBreakdown("hell-key-of-destiny-vi", map, { tokens: true })!.floors.find((f) => f.range === "50 - 59")!;

  it.each([
    ["Free taps", 116161, "becomes 7,750 tokens"],
    ["Juice", 109673, "becomes 60 Great Embers + 180 Great Needles"],
    ["Selectable Astrogems", 86000, null],
    ["Fusions", 57600, "becomes 360 Lumenter Fusion Material"],
    ["Gold", 26400, null],
    ["Stones", 23360, "Pick Destruction (Red): becomes 540 Destruction Stones of Life"],
    ["Leapstones", 2398, "becomes 160 tokens"],
    ["Elysian ticket", 0, "removed in Korea"],
    ["Ability stones", 0, "each becomes 10 Silver"],
  ])("%s", (column, gold, note) => {
    const c = floor.candidates.find((x) => x.column === column)!;
    expect(Math.round(c.gold)).toBe(gold);
    expect(c.unknown).toBe(false);
    if (note) expect(c.note).toBe(note);
  });

  it("counts Karma and Bracelets as unknown, not as worthless", () => {
    const unknown = floor.candidates.filter((c) => c.unknown);
    expect(unknown.map((c) => c.column).sort()).toEqual(["Bracelets", "Karma/Quality"]);
    for (const c of unknown) expect(c.gold).toBe(0);
  });

  it("leaves loose shards out of the guaranteed rewards", () => {
    expect(Math.round(floor.base)).toBe(1034);
    expect(floor.baseLines.find((l) => l.column === "Base shards")).toMatchObject({ gold: 0, unknown: true });
  });
});

describe("toTokenPrices", () => {
  it("converts, removes, keeps and drops, without touching its input", () => {
    const today = { "destiny-leapstone": 10, "solar-grace": 50, gold: 1, "processed-astrogem-box": 9000 };
    const copy = { ...today };
    const out = toTokenPrices(today, units);
    expect(out["destiny-leapstone"]).toBeCloseTo(units.unit["exchange-token"] / 5, 9);
    expect(out["solar-grace"]).toBe(0);
    expect(out.gold).toBe(1);
    expect("processed-astrogem-box" in out).toBe(false); // unknown reads as unpriced, never as today's gold
    expect(today).toEqual(copy);
  });

  it("counts removed items as 0 even where today has no price for them", () => {
    expect(toTokenPrices({}, units)["rest-bonus-recovery-brew-30d"]).toBe(0);
  });

  it("keeps an item the user set to 0 at 0", () => {
    expect(toTokenPrices({ "lavas-breath": 0 }, units)["lavas-breath"]).toBe(0);
  });

  it("gives a shard pouch 3 tokens per 1,000 shards at every size", () => {
    const out = toTokenPrices({}, units);
    expect(out["destiny-shard"] * 3000).toBeCloseTo(out["destiny-shard-pouch-l"], 9);
    expect(out["destiny-shard"] * 1000).toBeCloseTo(out["destiny-shard-pouch-s"], 9);
  });
});

describe("the conversion table", () => {
  it("covers every item a pack, track, bonus room or Mari's Shop can list", () => {
    const listed = new Set([
      ...Object.values(RESOLVER).flatMap((c) => (c.standsFor ? [c.standsFor] : c.outputs.map((o) => o.slug))),
      ...MARIS_WARES.flatMap((w) => (w.slug === null ? [] : [w.slug])),
    ]);
    // Korea's notes give no usable rate for these. A slug that newly shows up here needs a decision:
    // add it to CONVERT, REMOVED or KEPT, or to this list when the rate really is unknown.
    expect([...listed].filter((s) => tokenFate(s) === "unknown").sort()).toEqual([
      "ancient-accessory-set-chest",
      "ancient-astrogem-selection-chest",
      "ancient-bracelet-chest",
      "astrogem-processing-option-refresh-ticket",
      "basic-life-energy-potion",
      "crystalline-aura-plus-14d",
      "joyful-legendary-card-pack",
      "processed-astrogem-box",
    ]);
  });

  it("puts no item in two lists", () => {
    for (const s of Object.keys(CONVERT)) expect(KEPT.has(s) || REMOVED.has(s) || s in HELL_KEY_MAP).toBe(false);
    for (const s of REMOVED) expect(KEPT.has(s)).toBe(false);
  });

  it("only names real reward columns", () => {
    const columns = new Set(Object.values(HELL_TIERS).flatMap((t) => t.columns));
    for (const c of Object.keys(TOKEN_COLUMNS)) if (c !== "Karma") expect(columns.has(c)).toBe(true);
  });
});

describe("buildPriceMap in Token values", () => {
  const map = buildPriceMap(NAE, { tokens: tokenUnits(NAE["superior-abidos-fusion-material"], KR), includePheons: true, blueCrystalGold: 300 });

  it("counts the brews as removed, not as the loot of the runs they used to give", () => {
    const pack = PACKS.find((p) => p.slug === "monthly-1200-crystal-pack")!;
    const line = (m: Record<string, number>, slug: string) => packValue(pack, m).lines.find((l) => l.slug === slug);
    expect(line(map, "rest-bonus-recovery-brew")).toMatchObject({ qty: 4, gold: 0 });
    expect(line(map, "aura-of-resonance-recovery-brew")).toMatchObject({ qty: 4, gold: 0 });
    expect(line(map, "destiny-shard")).toBeUndefined();
    expect(packValue(pack, map).total).toBeCloseTo(1200 * 300 + 5 * Math.round(map["ebony-cube-4th-unlock"]), -1);
    const gold = buildPriceMap(NAE, { blueCrystalGold: 300 });
    expect(line(gold, "rest-bonus-recovery-brew")).toBeUndefined();
    expect(line(gold, "destiny-shard")!.qty).toBe(4 * 52600); // Gold values still count one extra run each
  });

  it("averages keys over the converted rewards and ignores the pheon setting", () => {
    for (const slug of Object.keys(HELL_KEY_MAP)) {
      expect(map[slug]).toBeCloseTo(hellKeyBreakdown(slug, map, { tokens: true })!.ev, 9);
      expect(map[slug]).toBeGreaterThan(0);
    }
    expect(map["stone-of-soaring-engraving-setting-kit"]).toBe(0);
  });

  it("converts cube tickets as tickets", () => {
    expect(map["ebony-cube-4th-unlock"]).toBeCloseTo(1200 * map["great-destiny-leapstone"], 6);
  });

  it("follows a free tap at 50 or 10 tokens, not the honing price or its override", () => {
    const own = buildPriceMap(NAE, { tokens: units, tapOverrides: { transferred: 5000 } });
    expect(own["special-hone-tap-transferred"]).toBeCloseTo(50 * units.unit["exchange-token"], 9);
    expect(own["special-hone-tap-circulated"]).toBeCloseTo(10 * units.unit["exchange-token"], 9);
  });

  it("changes nothing when Token values are off", () => {
    expect(buildPriceMap(NAE, { tokens: null })).toEqual(buildPriceMap(NAE));
  });
});

describe("notes", () => {
  it("says what an item becomes", () => {
    expect(tokenNote([{ slug: "destiny-destruction-stone", qty: 25 }])).toBe("becomes 1 Destruction Stone of Life");
    expect(tokenNote([{ slug: "destiny-leapstone", qty: 5 }])).toBe("becomes 1 token");
    expect(tokenNote([{ slug: "elysian-attempt-plus-1", qty: 3 }])).toBe("removed in Korea");
    expect(tokenNote([{ slug: "hell-key-of-destiny-vi", qty: 1 }])).toBe("if opened before Part 2");
    expect(tokenNote([{ slug: "basic-life-energy-potion", qty: 1 }])).toBe("unknown after Part 2");
    expect(tokenNote([{ slug: "gold", qty: 1 }])).toBeNull();
    expect(tokenNote([])).toBeNull();
  });

  it("names a pack's uncounted items once each", () => {
    expect(uncountedNote(["gold", "ancient-bracelet-chest", "ancient-bracelet-chest"], displayName)).toBe(
      "Not counted, value after Part 2 unknown: Ancient Bracelet.",
    );
    expect(uncountedNote(["gold", "elysian-attempt-plus-1"], displayName)).toBeNull();
  });
});

describe("parseKorea", () => {
  const file = (over: Record<string, unknown> = {}) => ({
    date: "2026-12-27",
    items: { ...Object.fromEntries(KOREA_ITEMS.map((k) => [k, { average: KR.items[k], bundle: 1 }])), ...over },
  });

  it("reads the published file, ignoring items the estimate doesn't use", () => {
    expect(parseKorea(file({ "growth-coin-1": { average: 8.2, bundle: 1 } }))).toEqual(KR);
  });

  it.each([
    ["not an object", null],
    ["an array", []],
    ["no items", { date: "2026-12-27" }],
    ["a bad date", { ...file(), date: "yesterday" }],
    ["an impossible date", { ...file(), date: "2026-13-45" }],
    ["a missing material", file({ "great-ember": undefined })],
    ["a zero price", file({ "great-ember": { average: 0, bundle: 1 } })],
    ["a text price", file({ "great-ember": { average: "524", bundle: 1 } })],
    ["an absurd price", file({ "great-ember": { average: 1e9, bundle: 1 } })],
    ["a price per bundle", file({ "great-ember": { average: 5244, bundle: 10 } })],
  ])("rejects %s", (_name, raw) => {
    expect(parseKorea(raw)).toBeNull();
  });
});

describe("koreaIsOld", () => {
  it("turns old three days after the Korean day ends", () => {
    const end = Date.parse("2026-12-27T15:00:00Z");
    expect(koreaIsOld("2026-12-27", end + 3 * 86_400_000)).toBe(false);
    expect(koreaIsOld("2026-12-27", end + 3 * 86_400_000 + 1)).toBe(true);
  });
});
