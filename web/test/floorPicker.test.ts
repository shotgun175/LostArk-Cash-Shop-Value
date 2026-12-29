import { describe, it, expect } from "vitest";
import { KEY_OPTIONS, floorLink, keyOption, pickerRows, readFloorLink } from "../src/lib/packs/floorPicker";
import { hellKeyBreakdown, type FloorBreakdown } from "../src/lib/packs/ev";
import { buildPriceMap } from "../src/lib/packs/priceMap";
import fixture from "./fixtures/tjw-nae-prices.json";

const map = buildPriceMap(fixture.prices as Record<string, number>);
const floorOf = (slug: string, range = "50 - 59"): FloorBreakdown =>
  hellKeyBreakdown(slug, map)!.floors.find((f) => f.range === range)!;

/** A hand-made floor: gold per chest column, over `base` guaranteed gold. */
const floor = (base: number, golds: Record<string, number | "unknown">): FloorBreakdown => ({
  range: "50 - 59", p: 1, bestPick: 0, base, baseLines: [], floorTotal: 0, contribution: 0,
  candidates: Object.entries(golds).map(([column, g]) => ({
    column, qty: 1, gold: g === "unknown" ? 0 : g, unit: null, note: null, parts: [], unknown: g === "unknown",
  })),
});

describe("KEY_OPTIONS", () => {
  it("offers each item level's three keys once, newest first", () => {
    expect(KEY_OPTIONS).toHaveLength(15);
    expect(KEY_OPTIONS.slice(0, 3).map((o) => o.label)).toEqual(["1750 Hell Key", "1750 Netherworld Flame Key", "1750 Netherworld Frost Key"]);
    expect(KEY_OPTIONS[0].rarities).toHaveLength(7);
    expect(KEY_OPTIONS[1].rarities).toEqual(["Rare", "Epic", "Legendary"]);
  });

  it("maps an epic key to the option sharing its table", () => {
    expect(keyOption("hell-key-of-destiny-vi-epic")?.slug).toBe("hell-key-of-destiny-vi");
    expect(keyOption("nope")).toBeUndefined();
  });
});

describe("floor links", () => {
  it("round-trips every floor of every key and rarity", () => {
    for (const { slug, rarities } of KEY_OPTIONS)
      for (const rarity of rarities)
        for (const { range } of hellKeyBreakdown(slug, {}, { rarity })!.floors) {
          const link = floorLink({ slug, rarity, floor: range });
          expect(link).toMatch(/^\/hell-rewards\?key=[a-z-]+&rarity=[A-Za-z]+&floor=[\d-]+$/);
          expect(readFloorLink(new URLSearchParams(link.split("?")[1]))).toEqual({ slug, rarity, floor: range });
        }
  });

  it("opens an epic key's floor on its sibling, whose table it shares", () => {
    const link = floorLink({ slug: "hell-key-of-destiny-vi-epic", rarity: "Epic", floor: "80 - 89" });
    expect(readFloorLink(new URLSearchParams(link.split("?")[1]))).toEqual({ slug: "hell-key-of-destiny-vi", rarity: "Epic", floor: "80 - 89" });
  });

  it("ignores a query that does not name a real key, rarity and floor", () => {
    for (const q of ["", "key=nope&rarity=Rare&floor=50-59", "key=hell-key-of-destiny-vi&rarity=x&floor=50-59", "key=hell-key-of-destiny-vi&rarity=Rare&floor=999", "key=hell-key-of-destiny-vi&rarity=Rare", "key=__proto__&rarity=Rare&floor=50-59"])
      expect(readFloorLink(new URLSearchParams(q)), q).toBeNull();
  });
});

describe("pickerRows", () => {
  it("ranks a real floor by chest plus guaranteed gold and crowns the first", () => {
    const f = floorOf("hell-key-of-destiny-vi");
    const rows = pickerRows(f);
    expect(rows).toHaveLength(f.candidates.length);
    for (let i = 1; i < rows.length; i++) expect(rows[i].total!).toBeLessThanOrEqual(rows[i - 1].total!);
    expect(rows.map((r) => r.best)).toEqual(rows.map((_, i) => i === 0));
    for (const r of rows) expect(r.total).toBeCloseTo(r.gold + f.base, 9);
  });

  it("multiplies only the chest that has Wealth +1, and re-ranks", () => {
    const f = floor(1000, { A: 10_000, B: 9000, C: 2000 });
    expect(pickerRows(f).map((r) => [r.column, r.total])).toEqual([["A", 11_000], ["B", 10_000], ["C", 3000]]);
    const rows = pickerRows(f, { B: true });
    expect(rows.map((r) => [r.column, r.total, r.base, r.wealth])).toEqual([
      ["B", 19_000, 10_000, true],
      ["A", 11_000, 1000, false],
      ["C", 3000, 1000, false],
    ]);
    expect(rows[0].best).toBe(true);
    expect(pickerRows(f, { A: true, B: true }).filter((r) => r.wealth)).toHaveLength(2); // the altar can land twice
  });

  it("lets Wealth +1 make an otherwise worthless chest the best pick", () => {
    const rows = pickerRows(floor(5000, { A: 20_000, "Elysian ticket": 0 }), { "Elysian ticket": true });
    expect(rows[0]).toMatchObject({ column: "Elysian ticket", total: 50_000, best: true });
  });

  it("marks chests within 5% of the best as close", () => {
    const rows = pickerRows(floor(0, { A: 1000, B: 950, C: 949 }));
    expect(rows.map((r) => r.close)).toEqual([false, true, false]);
  });

  it("puts unknown chests last and never crowns them", () => {
    const rows = pickerRows(floor(1000, { Karma: "unknown", A: 0, B: 500 }), { Karma: true });
    expect(rows.map((r) => [r.column, r.total])).toEqual([["B", 1500], ["A", 1000], ["Karma", null]]);
    expect(rows.some((r) => r.wealth)).toBe(false); // nothing to multiply into a total nobody knows
  });

  it("lists chests that can't be sold after the ranked ones, before the unknown ones", () => {
    const rows = pickerRows(floor(0, { Karma: "unknown", "Lv. 8 Gems": 0, Juice: 500, Bracelets: 0 }));
    expect(rows.map((r) => [r.column, r.total])).toEqual([["Juice", 500], ["Bracelets", 0], ["Lv. 8 Gems", null], ["Karma", null]]);
    expect(rows.map((r) => r.unranked)).toEqual([false, false, true, false]);
  });

  it("crowns nothing when no chest beats the guaranteed rewards", () => {
    expect(pickerRows(floor(1000, { A: 0, B: 0 })).some((r) => r.best || r.close)).toBe(false);
    expect(pickerRows(floor(0, {}))).toEqual([]);
  });

  it("ignores Wealth +1 where there are no guaranteed rewards", () => {
    const rows = pickerRows(floorOf("netherworld-flame-key-vi"), { Gold: true });
    expect(rows.some((r) => r.wealth)).toBe(false);
  });
});
