import { describe, it, expect } from "vitest";
import { buildPackRows } from "../src/lib/packs/packRows";
import { buildPriceMap } from "../src/lib/packs/priceMap";
import { BC_PER_BUNDLE } from "../src/lib/packs/data/marisShop";
import fixture from "./fixtures/tjw-nae-prices.json";

// A fixed exchange input for these pinned numbers (it was the app's seed until 2026-10-25, when
// the seed became 35,000; the seed itself is tested in f4.test.ts and exchange.test.ts).
const F4 = 30000;
// buildPackRows takes the fully layered map, built the way the Packs tab builds it.
const prices = buildPriceMap(fixture.prices as Record<string, number>, { blueCrystalGold: F4 / BC_PER_BUNDLE });
const opts = { f4Input: F4, g2gInput: 0.03268824 }; // arbitrary g2g input (the old spec seed)

describe("buildPackRows", () => {
  const rows = buildPackRows(prices, opts);

  it("values a sampled active pack and fills both comparison columns", () => {
    // Sample a still-active pack (the 2026-08-12 rotation retired most of the old actives);
    // 172,875 / 45.5 is monthly-t4's TJW golden value on this fixture.
    const r = rows.find((x) => x.slug === "monthly-t4-growth-support")!;
    expect(r.total).toBe(172875);
    expect(r.goldPerRc!).toBeCloseTo(45.5, 1);
    expect(r.vsExchange).not.toBeNull();
    expect(r.vsG2G).not.toBeNull();
  });

  it("shows the frozen total (not fixture math) for a retired pack", () => {
    const r = rows.find((x) => x.slug === "horizon-growth-support-pack-i")!;
    expect(r.total).toBe(1537150);
    expect(r.goldPerRc!).toBeCloseTo(265.0, 1);
  });

  it("orders active packs before retired, each by gold/RC (equivalent) desc", () => {
    const firstRetiredIdx = rows.findIndex((r) => r.retired);
    const lastActiveIdx = rows.map((r) => r.retired).lastIndexOf(false);
    expect(lastActiveIdx).toBeLessThan(firstRetiredIdx);
    // BC-priced packs slot in at their RC equivalent (95 BC = 238 RC on the F4 exchange).
    const key = (r: (typeof rows)[number]) =>
      r.goldPerRc ?? (r.goldPerBc != null ? (r.goldPerBc * 95) / 238 : 0);
    const active = rows.filter((r) => !r.retired).map(key);
    expect(active).toEqual([...active].sort((a, b) => b - a));
  });

  it("prices BC packs against the BC exchange baseline and G2G via the shop-money equivalent", () => {
    // The whole BC cohort retired on 2026-08-26, so this now exercises the BC columns off a
    // frozen total (buildPackRows always passes useFrozen). 62,400 frozen gold for 150 BC
    // = 416 g/BC vs the 30,000/95 = 315.8 baseline -> +31.7%.
    const r = rows.find((x) => x.slug === "discount-superior-abidos-fusion")!;
    expect(r.goldPerBc!).toBeCloseTo(416, 1);
    expect(r.goldPerRc).toBeNull();
    expect(r.vsExchange!).toBeCloseTo(((416 - 30000 / 95) / (30000 / 95)) * 100, 1);
    // vs G2G off the shop-money equivalent: 150 BC = 375.8 RC = $3.13 -> 19,926 g/$,
    // vs G2G's 1000/0.03268824 = 30,592 g/$ -> -34.9%.
    const goldPerDollar = 62400 / (((150 * 238) / 95) * (100 / 12000));
    expect(r.vsG2G!).toBeCloseTo((goldPerDollar / (1000 / 0.03268824) - 1) * 100, 6);
    expect(r.vsG2G!).toBeCloseTo(-34.9, 1);
  });

  it("orders retired packs most-recently-retired first, then gold/RC desc", () => {
    const retired = rows.filter((r) => r.retired);
    // Newest retirement leads the section: the 2026-12-16 Harvest Paradise Pack (frozen 301.6
    // gold/RC), then the 2026-12-09 Shimmering Gem Pack (frozen 292.4 gold/RC), then the 2026-11-18 Autumn cohort by frozen gold/RC (Autumn Paradise 338.2,
    // Vambraces 242.7, Crystallized Stone 186.8, Shards 137.5), then the 2026-11-04 [Discount]
    // re-runs, whose BC packs rank at their frozen gold/BC x(95/238): Breath 1,226.7 g/BC =
    // 489.6, Superior Abidos 365.3 = 145.8, Destiny pouch 349.1 = 139.4. The 2026-10-21 cohort
    // follows; within that shared date the higher frozen gold/RC wins: Paradise Special II 373.3,
    // Dimensionalist Welcome 317.4, Welcome Growth 275.1, Summer Crystallized Stone 258.5,
    // Summer Shards 241.5, Weekly Astrogem 219.6.
    expect(retired.slice(0, 15).map((r) => r.slug)).toEqual([
      "harvest-paradise-pack",
      "shimmering-gem-pack",
      "autumn-paradise-pack",
      "vambraces-growth-package",
      "weekly-autumn-t4-crystallized-stone",
      "weekly-autumn-t4-shards-support",
      "discount-t4-breath-selection-chest-2",
      "discount-superior-abidos-fusion-2",
      "discount-crystallized-destiny-destruction-stone-pouch-2",
      "paradise-special-pack-ii-2",
      "dimensionalist-welcome-package",
      "dimensionalist-welcome-growth-package",
      "weekly-summer-t4-crystallized-stone",
      "weekly-summer-t4-shards-support",
      "weekly-astrogem-package",
    ]);
    // BC packs convert at x(95/238) to share the scale: in the 2026-08-26 cohort Breath's
    // 1058.7 g/BC = 422.6 RC-equivalent leads the 2+1 pack's 225.7 g/RC.
    const aug = retired.filter((r) => r.retiredOn === "2026-08-26").map((r) => r.slug);
    expect(aug.slice(0, 2)).toEqual(["discount-t4-breath-selection-chest", "2-plus-1-1000-crystal-pack"]);
    // retiredOn is non-increasing across the whole retired group.
    const dates = retired.map((r) => r.retiredOn ?? "");
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
    // Within a shared retirement date, higher gold/RC wins (the 2026-06-10 cohort).
    const sameDay = retired.filter((r) => r.retiredOn === "2026-06-10").map((r) => r.goldPerRc ?? 0);
    expect(sameDay).toEqual([...sameDay].sort((a, b) => b - a));
  });

  // The choose-N rank-pinning guard lives in packRowsCustomPicks.test.ts: it needs a live
  // custom pack, and both Summer Custom packs retired 2026-09-16 (retired rows are frozen).

  it("vsExchange sign tracks gold/RC vs the 126.05 baseline", () => {
    const horizon = rows.find((r) => r.slug === "horizon-growth-support-pack-i")!;
    const t4 = rows.find((r) => r.slug === "monthly-t4-growth-support")!;
    expect(horizon.vsExchange!).toBeGreaterThan(0); // frozen 265.0 >> 126.05
    expect(t4.vsExchange!).toBeLessThan(0);          // 45.5 < 126.05
  });
});
