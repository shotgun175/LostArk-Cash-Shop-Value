import { describe, it, expect } from "vitest";
import {
  binomial,
  G,
  columnPrice,
  chestVal,
  baseGold,
  hellKeyEv,
  hellKeyBreakdown,
  hellKeyColumnPrices,
  cubeEv,
  relicRecipe,
  pheonGold,
} from "../src/lib/packs/ev";
import { buildPriceMap } from "../src/lib/packs/priceMap";
import { BAKED } from "../src/lib/packs/data/constants";
import {
  HELL_TIERS,
  PROBABILITIES,
  HELL_KEY_MAP,
  SKIP_COLUMNS,
} from "../src/lib/packs/data/hellRewards";
import fixture from "./fixtures/tjw-nae-prices.json";

const NAE = fixture.prices as Record<string, number>;

describe("binomial", () => {
  it("computes small coefficients", () => {
    expect(binomial(5, 2)).toBe(10);
    expect(binomial(11, 3)).toBe(165);
    expect(binomial(4, 2)).toBe(6);
  });
  it("handles edges", () => {
    expect(binomial(5, 0)).toBe(1);
    expect(binomial(5, 5)).toBe(1);
    expect(binomial(3, 4)).toBe(0);
  });
});

describe("G (expected best of k)", () => {
  it("returns arr[0] when k >= length", () => {
    expect(G([100, 50, 10], 3)).toBe(100);
  });
  it("returns 0 for empty arr or k<=0", () => {
    expect(G([], 3)).toBe(0);
    expect(G([100, 50], 0)).toBe(0);
  });
  it("matches the hand-computed best-of-2 of [100,80,60,40]", () => {
    // r = C(4,2) = 6; sum_{o=0..2} arr[o]*C(3-o,1)/6
    // = (100*3 + 80*2 + 60*1)/6 = 520/6 = 86.6667
    expect(G([100, 80, 60, 40], 2)).toBeCloseTo(86.6667, 4);
  });
});

describe("chestVal", () => {
  it("values random astrogems (b=rare @100)", () => {
    // "0|15|0" -> 15 * astrogem.rare(100) = 1500
    expect(chestVal("Random Astrogems", "0|15|0", {})).toBe(1500);
  });
  it("values selectable astrogems (c=epic @43000, the NPC picked-epic anchor)", () => {
    // "0|0|3" -> 3 * astrogem.epic(43000) = 129000 (fixed 2026-08-14: the floor chest is a
    // selection, so the epic side uses the same 43,000 anchor as epic-astrogem-selected).
    expect(chestVal("Selectable Astrogems", "0|0|3", {})).toBe(129000);
  });
  it("prices Juice as 1 lava + 3 glacier per unit on every tier (deliberate TJW divergence)", () => {
    // 96 x (400 + 3 x 319) = 96 x 1357 = 130,272 — the 1730 destiny floor 70-79 cell.
    expect(chestVal("Juice", 96, { "lavas-breath": 400, "glaciers-breath": 319 })).toBe(130272);
    // Falls back to lava 400 / glacier 200 when unpriced: 320 x 1000.
    expect(chestVal("Juice", 320, {})).toBe(320000);
  });
  it("picks the max of the two Stones valuations", () => {
    // Stones slug cheap, blue-stone slug rich -> blue-stone path (qty*3*blue) wins.
    const prices = {
      "destiny-crystallized-destruction-stone": 1, // Stones per-unit
      "destiny-crystallized-guardian-stone": 10, // Base blue stones per-unit
    };
    // max(100*1, 100*3*10) = max(100, 3000) = 3000
    expect(chestVal("Stones", 100, prices)).toBe(3000);
    // Now make the Stones slug rich -> direct path wins.
    const prices2 = {
      "destiny-crystallized-destruction-stone": 50,
      "destiny-crystallized-guardian-stone": 1,
    };
    // max(100*50, 100*3*1) = max(5000, 300) = 5000
    expect(chestVal("Stones", 100, prices2)).toBe(5000);
  });
});

describe("columnPrice", () => {
  it("returns flat value for flat columns", () => {
    expect(columnPrice("Karma", {})).toBe(600);
    expect(columnPrice("Gold", {})).toBe(1);
  });
  it("returns 0 for untradable columns", () => {
    expect(columnPrice("Accessories", {})).toBe(0);
  });
  it("uses the 1730 slug when present, else its fallback", () => {
    expect(columnPrice("Fusions", { "superior-abidos-fusion-material": 171 })).toBe(171);
    expect(columnPrice("Fusions", {})).toBe(241); // fallback1730
  });
});

describe("baseGold", () => {
  it("sums the four base columns at the floor-100 destiny rewards", () => {
    const f = HELL_TIERS["1730 Destiny Rewards"].floors["100"];
    // base red 110 @29 + base blue 680 @0.92 + base leap 15 @47 + base shards 18000 @0.224
    const prices = {
      "destiny-crystallized-destruction-stone": 29,
      "destiny-crystallized-guardian-stone": 0.92,
      "great-destiny-leapstone": 47,
      "destiny-shard": 0.224,
    };
    const expected = 110 * 29 + 680 * 0.92 + 15 * 47 + 18000 * 0.224;
    expect(baseGold(f, prices)).toBeCloseTo(expected, 4);
    // matches TJW's displayed "Base" of 8,553 g for the 100 floor (legendary key)
    expect(Math.round(baseGold(f, prices))).toBe(8553);
  });
});

// 1730 golden EVs — self-goldens on the Season-4 datamine tables at the pinned fixture.
// History: the original TJW-verbatim tables reproduced his live /math page exactly
// (2026-06-15 capture: Legendary V = 189,684 | Epic V = 129,295 | Flame = 48,636 |
// Frost = 50,440, re-verified to the gold against his current build on 2026-07-30 — the
// engine ALGORITHM is his, byte-parity). On 2026-07-30 the user moved all tiers to the
// datamine (merged Karma/Quality, selection-chest astrogems, FlameFrost Juice column,
// base 26/170) and priced Juice everywhere, so these values deliberately sit above his.
// Re-baselined 2026-08-14 (user sign-off): the selectable-astrogem pipe EV's epic side moved
// 15,000 -> 43,000 (the NPC picked-epic anchor); both the Destiny AND FlameFrost 1730 tables
// carry astrogem pipe cells, so all four keys rose.
// (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule) Every chest
// present on a floor now takes a best-of-3 slot, so all four keys dropped (were 208,169 /
// 141,600 / 109,391 / 113,539).
describe("hellKeyEv 1730 goldens (datamine tables, our model)", () => {
  const map = buildPriceMap(NAE);
  const golden: Record<string, number> = {
    "splendid-hell-key-of-destiny-v": 189450,
    "splendid-hell-key-of-destiny-v-epic": 129313,
    "splendid-netherworld-flame-key": 80995,
    "splendid-netherworld-frost-key": 84125,
  };
  for (const [slug, expected] of Object.entries(golden)) {
    it(`reproduces ${slug} = ${expected} (±1)`, () => {
      expect(Math.abs(Math.round(hellKeyEv(slug, map)) - expected)).toBeLessThanOrEqual(1);
    });
  }
});

// Per-floor cross-check: reconstruct one floor's contribution from the formula and the
// fixture, and assert it matches the engine's own row exactly. This proves the best-pick
// blend + base + normalization are correct, not just the summed total.
describe("hellKeyEv per-floor reconstruction (engine internals)", () => {
  const map = buildPriceMap(NAE);

  // Helper mirroring the inner loop, returning per-floor diagnostics. It follows the current
  // draw rule (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule):
  // every chest present on the floor is an offer, so a 0-gold value is pushed too and only an
  // absent cell is skipped.
  function perFloor(slug: string) {
    const m = HELL_KEY_MAP[slug];
    const tier = HELL_TIERS[m.tierLabel];
    const probs = PROBABILITIES[m.probKey as keyof typeof PROBABILITIES];
    let sump = 0;
    const rows = probs.map((pr) => {
      const rewards = tier.floors[pr.range];
      const p = Number(pr[m.rarityTier]) || 0;
      sump += p;
      const cands: number[] = [];
      for (const col of tier.columns) {
        if (SKIP_COLUMNS.has(col)) continue;
        const cell = rewards[col];
        if (cell === undefined || cell === null || cell === "") continue;
        cands.push(chestVal(col, cell, map, tier));
      }
      cands.sort((a, b) => b - a);
      const bestPick = 0.95 * G(cands, 3) + 0.05 * G(cands, 4);
      const base = baseGold(rewards, map, tier);
      return { range: pr.range, p, bestPick, base, offers: cands.length };
    });
    return { rows, sump };
  }

  it("matches hellKeyBreakdown on every floor of every key (best pick, base, offer count)", () => {
    for (const slug of Object.keys(HELL_KEY_MAP)) {
      const { rows, sump } = perFloor(slug);
      const b = hellKeyBreakdown(slug, map)!;
      expect(b.floors.map((f) => f.range)).toEqual(rows.map((r) => r.range));
      expect(b.sump).toBeCloseTo(sump, 12);
      rows.forEach((r, i) => {
        const f = b.floors[i];
        expect(f.bestPick).toBeCloseTo(r.bestPick, 6);
        expect(f.base).toBeCloseTo(r.base, 6);
        expect(f.candidates.length).toBe(r.offers);
      });
    }
  });

  it("legendary destiny floor 70-79: best-pick 150,005 / base 6,433 / contribution 37,731", () => {
    // Reference history: TJW's June-vintage row was 148,053 / 6,433 / 37,260; then
    // 157,779 / 6,433 / 39,606 after the priced Juice chest + datamine table swap
    // (2026-07-30); the 2026-08-14 shift is the astrogem pipe-EV fix (epic 15k -> 43k), to
    // 165,199 / 6,433 / 41,395.
    // (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule)
    const { rows, sump } = perFloor("splendid-hell-key-of-destiny-v");
    const r = rows.find((x) => x.range === "70 - 79")!;
    expect(Math.round(r.bestPick)).toBe(150005);
    expect(Math.round(r.base)).toBe(6433);
    const contribution = (r.bestPick + r.base) * (r.p / sump);
    expect(Math.round(contribution)).toBe(37731);
  });

  it("flame floor 10-19: best-pick 53,127 / base 0 / contribution 18,729", () => {
    // Was 36,000 / 0 / 12,691 on TJW's juice-less table; the datamine 1730 FlameFrost table
    // gained a Juice column (75 units on this floor) that now leads the best-of-3 pool
    // (72,920 / 0 / 25,707 until the draw-rule change).
    // (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule)
    const { rows, sump } = perFloor("splendid-netherworld-flame-key");
    const r = rows.find((x) => x.range === "10 - 19")!;
    expect(Math.round(r.bestPick)).toBe(53127);
    expect(Math.round(r.base)).toBe(0);
    const contribution = (r.bestPick + r.base) * (r.p / sump);
    expect(Math.round(contribution)).toBe(18729);
  });
});

describe("hellKeyEv sanity bounds", () => {
  const map = buildPriceMap(NAE);
  it("legendary hell-key-v in (150000, 230000)", () => {
    const v = hellKeyEv("splendid-hell-key-of-destiny-v", map);
    expect(v).toBeGreaterThan(150000);
    expect(v).toBeLessThan(230000);
  });
  it("epic hell-key-v in (100000, 160000)", () => {
    const v = hellKeyEv("splendid-hell-key-of-destiny-v-epic", map);
    expect(v).toBeGreaterThan(100000);
    expect(v).toBeLessThan(160000);
  });
  it("flame & frost each in (60000, 160000)", () => {
    // Bounds widened 2026-07-30: the datamine 1730 FlameFrost table's Juice column roughly
    // doubles these keys vs the old juice-less values (~48-50k).
    const flame = hellKeyEv("splendid-netherworld-flame-key", map);
    const frost = hellKeyEv("splendid-netherworld-frost-key", map);
    expect(flame).toBeGreaterThan(60000);
    expect(flame).toBeLessThan(160000);
    expect(frost).toBeGreaterThan(60000);
    expect(frost).toBeLessThan(160000);
  });
  it("returns 0 for an unknown slug", () => {
    expect(hellKeyEv("not-a-key", map)).toBe(0);
  });
});

describe("cubeEv", () => {
  it("uses fallbacks with empty prices", () => {
    // round(22*500 + 41*107 + 8*200 + 8*400) = round(11000+4387+1600+3200) = 20187
    expect(cubeEv("ebony-cube-4th-unlock", {})).toBe(20187);
  });
  it("returns 0 for an unknown slug", () => {
    expect(cubeEv("not-a-cube", {})).toBe(0);
  });
});

describe("relicRecipe", () => {
  it("returns the max of the present engravings", () => {
    expect(relicRecipe({ grudge: 100, "raid-captain": 200 })).toBe(200);
  });
  it("returns 0 when none present", () => {
    expect(relicRecipe({})).toBe(0);
  });
});

// ---------------- 1750 tier (the ilvl-1750 "VI" hell keys) ----------------
// Tables transcribed from the sekwahar datamine; the datamine wins every conflict with the
// Arkemys sheet (locked in DECISIONS.md, see docs/Hell-1750-Gap-Analysis-2026-07-30.md).
// EVs for these keys are OUR baseline, deliberately not TJW-anchored (he has no 1750 math yet).

describe("Karma/Quality merged column (1750)", () => {
  it("values a karma|quality pick-one cell at max(karma x 600, quality x 0)", () => {
    // Floor 0-9 destiny cell "9|7": karma side 9 x 600 = 5400 always wins (quality unit 0).
    expect(chestVal("Karma/Quality", "9|7", {})).toBe(5400);
    // Floor 100 cell "300|250" -> 180000.
    expect(chestVal("Karma/Quality", "300|250", {})).toBe(180000);
  });
  it("lists Karma/Quality as a flat 600 per-unit in the prices-used table", () => {
    const cols = hellKeyColumnPrices("hell-key-of-destiny-vi", {});
    const kq = cols.find((c) => c.column === "Karma/Quality")!;
    expect(kq.perUnit).toBe(600);
    expect(kq.source).toBe("flat");
  });
});

describe("Juice column (live-priced on all tiers per user decision 2026-07-30)", () => {
  it("values a juice unit as 1 lavas-breath + 3 glaciers-breath", () => {
    const prices = { "lavas-breath": 400, "glaciers-breath": 300 };
    // per unit = 400 + 3 x 300 = 1300; 1750 destiny floor 0-9 has 12 juice -> 15600
    expect(chestVal("Juice", 12, prices)).toBe(15600);
  });
  it("lists Juice with a live source in the prices-used table", () => {
    const cols = hellKeyColumnPrices("netherworld-flame-key-vi", {
      "lavas-breath": 400,
      "glaciers-breath": 300,
    });
    const j = cols.find((c) => c.column === "Juice")!;
    expect(j.perUnit).toBe(1300);
    expect(j.source).toBe("live");
  });
});

describe("lower tiers (1640/1680/1700, datamine-generated)", () => {
  it("has all six lower-tier tables with 11 floors each", () => {
    for (const label of [
      "1700 Destiny Rewards", "1700 FlameFrost Rewards",
      "1680 Destiny Rewards", "1680 FlameFrost Rewards",
      "1640 Destiny Rewards", "1640 FlameFrost Rewards",
    ]) {
      expect(Object.keys(HELL_TIERS[label].floors).length).toBe(11);
    }
  });
  it("locks datamine spot cells", () => {
    const d1700 = HELL_TIERS["1700 Destiny Rewards"].floors;
    expect(d1700["0 - 9"].Stones).toBe(2000);
    expect(d1700["0 - 9"].Shards).toBe(12500);
    expect(d1700["100"].Fusions).toBe(2800);
    expect(d1700["100"]["Astrogem chests"]).toBe(11);
    expect(d1700["0 - 9"]["Base shards"]).toBe(4500);
    expect(HELL_TIERS["1640 FlameFrost Rewards"].floors["100"]["Lv. 8 Gems"]).toBe(3);
    expect(HELL_TIERS["1680 Destiny Rewards"].floors["0 - 9"]["Karma/Quality"]).toBe("4|1");
  });
  it("values lower-tier Stones with the raw destiny-stone override", () => {
    const tier = HELL_TIERS["1700 Destiny Rewards"];
    const prices = { "destiny-destruction-stone": 0.06, "destiny-guardian-stone": 0.03 };
    // max(2000 x 0.06, 2000 x 3 x 0.03) = max(120, 180) = 180
    expect(chestVal("Stones", 2000, prices, tier)).toBe(180);
    // 1730 keeps the crystallized slug (no override): unpriced here -> fallback 31.3.
    expect(chestVal("Stones", 100, {}, HELL_TIERS["1730 Destiny Rewards"])).toBeCloseTo(
      Math.max(100 * 31.3, 100 * 3 * 1.45), 6,
    );
  });
  it("prices Astrogem chests via the baked rare-epic-astrogem", () => {
    expect(chestVal("Astrogem chests", 5, { "rare-epic-astrogem": 3750 })).toBe(18750);
    expect(chestVal("Astrogem chests", 5, {})).toBe(18750); // fallback 3750 (official-KR 90/10 box)
  });
  it("values lower-tier Free taps at Arkemys' T4 unit of 100, not 1000", () => {
    expect(chestVal("Free taps", 90, {}, HELL_TIERS["1700 Destiny Rewards"])).toBe(9000);
    // 1730 keeps the 1000/tap Transferred convention (D6).
    expect(chestVal("Free taps", 24, {}, HELL_TIERS["1730 Destiny Rewards"])).toBe(24000);
  });
  it("maps the twelve lower-tier keys", () => {
    expect(HELL_KEY_MAP["hell-key-of-destiny-iv"]).toEqual({
      tierLabel: "1700 Destiny Rewards", rarityTier: "Legendary", probKey: "Destiny",
    });
    expect(HELL_KEY_MAP["hell-key-of-destiny-ii-epic"]).toEqual({
      tierLabel: "1640 Destiny Rewards", rarityTier: "Epic", probKey: "Destiny",
    });
    expect(HELL_KEY_MAP["netherworld-flame-key-iii"]).toEqual({
      tierLabel: "1680 FlameFrost Rewards", rarityTier: "Legendary", probKey: "Flame",
    });
    expect(Object.keys(HELL_KEY_MAP).length).toBe(20);
  });
});

describe("1750 reward tables (datamine-locked cells)", () => {
  it("both 1750 tiers exist with the same 11 floor brackets as 1730", () => {
    expect(Object.keys(HELL_TIERS["1750 Destiny Rewards"].floors)).toEqual(
      Object.keys(HELL_TIERS["1730 Destiny Rewards"].floors),
    );
    expect(Object.keys(HELL_TIERS["1750 FlameFrost Rewards"].floors)).toEqual(
      Object.keys(HELL_TIERS["1730 FlameFrost Rewards"].floors),
    );
  });
  it("uses the datamine Fusions column, not the sheet's stale 1730 copy", () => {
    const f = HELL_TIERS["1750 Destiny Rewards"].floors;
    expect(f["0 - 9"].Fusions).toBe(75);
    expect(f["40 - 49"].Fusions).toBe(270);
    expect(f["100"].Fusions).toBe(2400);
  });
  it("uses the datamine base mats at floor 0-9 (shards 5200 / red 26 / blue 170)", () => {
    const f = HELL_TIERS["1750 Destiny Rewards"].floors["0 - 9"];
    expect(f["Base shards"]).toBe(5200);
    expect(f["Base red stones"]).toBe(26);
    expect(f["Base blue stones"]).toBe(170);
  });
  it("floor 100 Ability stones is the datamine 220, not the sheet's 230", () => {
    // Caught by the 2026-07-30 adversarial verify pass: the Arkemys sheet (and the gap doc's
    // reconciled table) carried 230; both datamine views say 220. EV-neutral while Include
    // pheons is off (the default: the chest is a 0-gold offer at any count); with it on, the
    // count is priced at 9 pheons each.
    expect(HELL_TIERS["1750 Destiny Rewards"].floors["100"]["Ability stones"]).toBe(220);
  });
  it("FlameFrost VI Lv. 8 Gems are 5/6/7 at 80-89/90-99/Max (was 4/5/6 at 1730)", () => {
    const f = HELL_TIERS["1750 FlameFrost Rewards"].floors;
    expect(f["80 - 89"]["Lv. 8 Gems"]).toBe(5);
    expect(f["90 - 99"]["Lv. 8 Gems"]).toBe(6);
    expect(f["100"]["Lv. 8 Gems"]).toBe(7);
  });
  it("1750 Destiny drops the Accessories and Random Astrogems columns", () => {
    const cols = HELL_TIERS["1750 Destiny Rewards"].columns;
    expect(cols).not.toContain("Accessories");
    expect(cols).not.toContain("Random Astrogems");
    expect(cols).toContain("Karma/Quality");
  });
});

describe("1750 hell key map", () => {
  it("maps the four VI keys onto the 1750 tiers with the reused probability tables", () => {
    expect(HELL_KEY_MAP["hell-key-of-destiny-vi"]).toEqual({
      tierLabel: "1750 Destiny Rewards", rarityTier: "Legendary", probKey: "Destiny",
    });
    expect(HELL_KEY_MAP["hell-key-of-destiny-vi-epic"]).toEqual({
      tierLabel: "1750 Destiny Rewards", rarityTier: "Epic", probKey: "Destiny",
    });
    expect(HELL_KEY_MAP["netherworld-flame-key-vi"]).toEqual({
      tierLabel: "1750 FlameFrost Rewards", rarityTier: "Legendary", probKey: "Flame",
    });
    expect(HELL_KEY_MAP["netherworld-frost-key-vi"]).toEqual({
      tierLabel: "1750 FlameFrost Rewards", rarityTier: "Legendary", probKey: "Frost",
    });
  });
});

// Self-goldens: OUR baseline, deliberately not TJW-anchored (he has no 1750 math yet).
// Originally computed 2026-07-30 on the pinned fixture at the model decisions locked in
// docs/Hell-1750-Gap-Analysis-2026-07-30.md: datamine tables, live-priced Juice
// (lava 330 + 3 x glacier 319 = 1287/unit at this fixture), Karma/Quality max(600, 0),
// taps flat 1000 at that point. Re-baselined 2026-08-02 (owner sign-off): taps are now
// priced by the live special-hone tap engine (Maxroll-model port of TJW's compiled app,
// see specialHone.ts / tapPrices.ts) instead of the flat 1000, so the values below are
// the current goldens under that model. When TJW ships 1750, diff as a cross-check only
// (DECISIONS.md); adopt a specific fix only if the diff exposes a real error, never
// blanket re-anchor.
// Re-baselined 2026-08-14 (user sign-off): astrogem pipe-EV epic 15k -> 43k (both 1750 tables
// carry astrogem pipe cells), lifting all four VI keys.
// (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule) Every chest
// present on a floor now takes a best-of-3 slot (were 253,842 / 174,425 / 137,864 / 143,155).
describe("1750 hellKeyEv self-goldens (our baseline)", () => {
  const map = buildPriceMap(NAE);
  const golden: Record<string, number> = {
    "hell-key-of-destiny-vi": 231145,
    "hell-key-of-destiny-vi-epic": 159450,
    "netherworld-flame-key-vi": 102825,
    "netherworld-frost-key-vi": 106795,
  };
  for (const [slug, expected] of Object.entries(golden)) {
    it(`${slug} = ${expected} exactly`, () => {
      expect(Math.round(hellKeyEv(slug, map))).toBe(expected);
    });
  }
  it("each VI key values above its V counterpart at the same prices", () => {
    expect(hellKeyEv("hell-key-of-destiny-vi", map)).toBeGreaterThan(hellKeyEv("splendid-hell-key-of-destiny-v", map));
    expect(hellKeyEv("hell-key-of-destiny-vi-epic", map)).toBeGreaterThan(hellKeyEv("splendid-hell-key-of-destiny-v-epic", map));
    expect(hellKeyEv("netherworld-flame-key-vi", map)).toBeGreaterThan(hellKeyEv("splendid-netherworld-flame-key", map));
    expect(hellKeyEv("netherworld-frost-key-vi", map)).toBeGreaterThan(hellKeyEv("splendid-netherworld-frost-key", map));
  });
});

// Self-goldens for the 1640/1680/1700 keys at the pinned fixture (originally computed
// 2026-07-30): datamine tables, juice priced, astrogem chests at the baked 4300. Circulated
// taps were originally valued at the flat 100 (Arkemys T4 unit); re-baselined 2026-08-02
// (owner sign-off) to the live special-hone tap engine (Maxroll-model port, see
// specialHone.ts / tapPrices.ts), so the values below price Circulated taps live too.
// OUR baseline: no TJW anchor exists for these tiers on Season-4 data.
describe("lower-tier hellKeyEv self-goldens (our baseline)", () => {
  const map = buildPriceMap(NAE);
  // 1700 re-baselined 2026-08-14: its tables price "Astrogem chests" (numeric cells), whose
  // baked box value moved 4,300 -> 3,750 (official-KR 90/10 odds); 1640/1680 are unaffected.
  // All twelve (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule).
  // Were, in order: 189,893 / 131,127 / 94,794 / 98,464; 186,488 / 127,613 / 93,292 / 96,510;
  // 134,983 / 91,641 / 71,792 / 74,425.
  const golden: Record<string, number> = {
    "hell-key-of-destiny-iv": 170678,
    "hell-key-of-destiny-iv-epic": 118346,
    "netherworld-flame-key-iv": 71904,
    "netherworld-frost-key-iv": 74716,
    "hell-key-of-destiny-iii": 165855,
    "hell-key-of-destiny-iii-epic": 113889,
    "netherworld-flame-key-iii": 63283,
    "netherworld-frost-key-iii": 65523,
    "hell-key-of-destiny-ii": 119633,
    "hell-key-of-destiny-ii-epic": 81533,
    "netherworld-flame-key-ii": 48084,
    "netherworld-frost-key-ii": 49847,
  };
  for (const [slug, expected] of Object.entries(golden)) {
    it(`${slug} = ${expected} exactly`, () => {
      expect(Math.round(hellKeyEv(slug, map))).toBe(expected);
    });
  }
  it("destiny keys rise with ilvl (II < III < IV < V < VI)", () => {
    const ladder = ["hell-key-of-destiny-ii", "hell-key-of-destiny-iii", "hell-key-of-destiny-iv", "splendid-hell-key-of-destiny-v", "hell-key-of-destiny-vi"]
      .map((s) => hellKeyEv(s, map));
    for (let i = 1; i < ladder.length; i++) expect(ladder[i]).toBeGreaterThan(ladder[i - 1]);
  });
  it("netherworld keys rise with ilvl too (fixed by the 1730 datamine swap)", () => {
    for (const family of [
      ["netherworld-flame-key-ii", "netherworld-flame-key-iii", "netherworld-flame-key-iv", "splendid-netherworld-flame-key", "netherworld-flame-key-vi"],
      ["netherworld-frost-key-ii", "netherworld-frost-key-iii", "netherworld-frost-key-iv", "splendid-netherworld-frost-key", "netherworld-frost-key-vi"],
    ]) {
      const ladder = family.map((s) => hellKeyEv(s, map));
      for (let i = 1; i < ladder.length; i++) expect(ladder[i]).toBeGreaterThan(ladder[i - 1]);
    }
  });
});

describe("hellKeyBreakdown candidates / base / rarity opts", () => {
  const map = buildPriceMap(NAE);
  it("exposes every present chest as a DESC-sorted candidate, 0-gold included, whose top value bounds bestPick", () => {
    // (re-baselined 2026-10-25: zero-gold chests count as offers, TJW 2026-10-21 rule) Was
    // "positive candidates" (every gold > 0) under the old positive-gold-only pool.
    const b = hellKeyBreakdown("hell-key-of-destiny-vi", map)!;
    const tier = HELL_TIERS["1750 Destiny Rewards"];
    for (const f of b.floors) {
      const golds = f.candidates.map((c) => c.gold);
      expect(golds).toEqual([...golds].sort((x, y) => y - x));
      expect(golds.every((g) => g >= 0)).toBe(true);
      const present = tier.columns.filter(
        (col) => !SKIP_COLUMNS.has(col) && tier.floors[f.range][col] !== undefined,
      );
      expect(f.candidates.map((c) => c.column).sort()).toEqual([...present].sort());
      const stones = f.candidates.find((c) => c.column === "Ability stones")!;
      expect(stones.gold).toBe(0);
      expect(stones.note).toBe("Pheons excluded");
      if (golds.length > 0) expect(f.bestPick).toBeLessThanOrEqual(golds[0]);
    }
  });
  it("labels the Stones pick side and the Juice composition", () => {
    const b = hellKeyBreakdown("hell-key-of-destiny-vi", map)!;
    const f = b.floors.find((x) => x.range === "50 - 59")!;
    expect(f.candidates.find((c) => c.column === "Stones")!.note).toMatch(/^Pick (Destruction \(Red\)|Guardian \(Blue\))$/);
    const juice = f.candidates.find((c) => c.column === "Juice")!;
    expect(juice.note).toBe(`${juice.qty} Lava's + ${juice.qty * 3} Glacier's`);
  });
  it("flips the Stones note to the blue side when 3x guardian stones win", () => {
    // The regex above accepts either side; pin the other branch with a guardian-rich map.
    const blueRich = {
      ...map,
      "destiny-crystallized-destruction-stone": 0.01,
      "destiny-crystallized-guardian-stone": 50,
    };
    const f = hellKeyBreakdown("hell-key-of-destiny-vi", blueRich)!.floors.find((x) => x.range === "50 - 59")!;
    const blue = f.candidates.find((c) => c.column === "Stones")!;
    expect(blue.note).toBe("Pick Guardian (Blue)");
    // Counted and priced as the blue stones you get, three for each red one.
    const red = hellKeyBreakdown("hell-key-of-destiny-vi", { ...blueRich, "destiny-crystallized-destruction-stone": 500 })!;
    expect(blue.qty).toBe(3 * red.floors.find((x) => x.range === "50 - 59")!.candidates.find((c) => c.column === "Stones")!.qty);
    expect(blue.unit).toBeCloseTo(50, 9);
    expect(blue.gold).toBeCloseTo(blue.qty * 50, 6);
  });
  it("itemizes the base rewards, summing to the floor's base", () => {
    const plain = hellKeyBreakdown("hell-key-of-destiny-vi", map)!;
    for (const f of plain.floors) {
      expect(f.baseLines.map((l) => l.column)).toEqual(["Base red stones", "Base blue stones", "Base leapstones", "Base shards"]);
      expect(f.baseLines.reduce((s, l) => s + l.gold, 0)).toBeCloseTo(f.base, 9);
    }
    expect(hellKeyBreakdown("netherworld-flame-key-vi", map)!.floors.every((f) => f.baseLines.length === 0)).toBe(true);
    expect(plain.ev).toBeCloseTo(hellKeyEv("hell-key-of-destiny-vi", map), 9);
  });
  it("rarity override changes the weighting; unsupported columns clamp", () => {
    const leg = hellKeyBreakdown("hell-key-of-destiny-vi", map)!;
    const anc = hellKeyBreakdown("hell-key-of-destiny-vi", map, { rarity: "Ancient" })!;
    expect(anc.ev).toBeGreaterThan(leg.ev);
    expect(anc.effectiveRarity).toBe("Ancient");
    expect(anc.rarityClamped).toBe(false);
    const flame = hellKeyBreakdown("netherworld-flame-key-vi", map, { rarity: "Ancient" })!;
    expect(flame.effectiveRarity).toBe("Legendary");
    expect(flame.rarityClamped).toBe(true);
    expect(flame.ev).toBeCloseTo(hellKeyBreakdown("netherworld-flame-key-vi", map)!.ev, 9);
  });
  it("clamps a non-rarity key instead of weighting by it", () => {
    // "range" is a real field on every probability row, so a membership-only check would accept it
    // and weight every floor at p = 0 (sump 0 -> NaN ev).
    const b = hellKeyBreakdown("hell-key-of-destiny-vi", map, { rarity: "range" })!;
    expect(b.effectiveRarity).toBe("Legendary");
    expect(b.rarityClamped).toBe(true);
    expect(Number.isFinite(b.ev)).toBe(true);
    expect(b.ev).toBeCloseTo(hellKeyBreakdown("hell-key-of-destiny-vi", map)!.ev, 9);
  });
});

describe("buildPriceMap", () => {
  const map = buildPriceMap(NAE);
  it("includes the 4 hell-key EVs as numbers", () => {
    for (const slug of Object.keys(HELL_KEY_MAP)) {
      expect(typeof map[slug]).toBe("number");
      expect(map[slug]).toBeGreaterThan(0);
    }
  });
  it("includes the 4 cube-unlock EVs as numbers", () => {
    for (const slug of ["ebony-cube-1st-unlock", "ebony-cube-2nd-unlock", "ebony-cube-3rd-unlock", "ebony-cube-4th-unlock"]) {
      expect(typeof map[slug]).toBe("number");
      expect(map[slug]).toBeGreaterThan(0);
    }
  });
  it("sets relic-combat-engraving-recipe to the max engraving", () => {
    expect(map["relic-combat-engraving-recipe"]).toBe(relicRecipe({ ...BAKED, ...NAE }));
  });
  it("prices gems off the region's default Lv. 8 baseline when the region does not override them", () => {
    // NAE prices carry no gem slugs, so Lv. 3 = the NA default 320,000 / 3^5 (2026-10-25;
    // re-baselined 2026-11-20: the NA Lv. 8 default moved to 320,000; was 348,000 / 243).
    expect(NAE["lv-3-gem"]).toBeUndefined();
    expect(map["lv-3-gem"]).toBe(320000 / 243);
  });
  it("lets region prices override baked values", () => {
    const overridden = buildPriceMap({ "lv-3-gem": 9999 });
    expect(overridden["lv-3-gem"]).toBe(9999);
  });
});

// Decision 1 (TJW 2026-10-21, adopted 2026-10-25): every chest PRESENT on a floor is an offer in
// the best-of-3 pick, even at 0 gold; only an absent cell is skipped.
describe("zero-gold offers count in the draw (TJW 2026-10-21 rule)", () => {
  const map = buildPriceMap(NAE);

  it("a 0-gold offer dilutes the best-of-3 pick", () => {
    // [100, 50, 0, 0] best of 3: C(4,3) = 4 draws; max is 100 in 3 of them, 50 in 1 -> 87.5.
    expect(G([100, 50, 0, 0], 3)).toBe(87.5);
    expect(G([100, 50], 3)).toBe(100);
  });

  it("every floor of every key offers exactly its present non-skip cells", () => {
    for (const [slug, m] of Object.entries(HELL_KEY_MAP)) {
      const tier = HELL_TIERS[m.tierLabel];
      for (const f of hellKeyBreakdown(slug, map)!.floors) {
        const rewards = tier.floors[f.range];
        const present = tier.columns.filter((col) => !SKIP_COLUMNS.has(col) && rewards[col] !== undefined);
        expect(f.candidates.length).toBe(present.length);
      }
    }
  });

  it("an absent cell is not an offer; the same chest is a 0-gold offer where present", () => {
    const tier = HELL_TIERS["1730 Destiny Rewards"];
    const b = hellKeyBreakdown("splendid-hell-key-of-destiny-v", map)!;
    const low = b.floors.find((f) => f.range === "0 - 9")!;
    expect(tier.floors["0 - 9"]["Elysian ticket"]).toBeUndefined();
    expect(low.candidates.some((c) => c.column === "Elysian ticket")).toBe(false);
    const high = b.floors.find((f) => f.range === "50 - 59")!;
    expect(tier.floors["50 - 59"]["Elysian ticket"]).toBeDefined();
    const ticket = high.candidates.find((c) => c.column === "Elysian ticket")!;
    expect(ticket.gold).toBe(0);
    expect(ticket.note).toBe("No gold value");
  });
});

// Decision 2 (TJW 2026-10-21, adopted 2026-10-25): opt-in "Include pheons" values each Ability
// stone at 9 pheons. Pheons-on values are tested by hand cases and direction only, never pinned
// as goldens (they scale with the user's F4 rate).
describe("Include pheons (opt-in Ability stones valuation)", () => {
  const tier = HELL_TIERS["1730 Destiny Rewards"];
  const keys = Object.keys(HELL_KEY_MAP);

  it("values Ability stones at 9 pheons each when on, 0 when off", () => {
    // 8 stones x 9 pheons x 1,700 gold = 122,400.
    expect(chestVal("Ability stones", 8, { pheon: 1700 }, tier, { includePheons: true })).toBe(122400);
    expect(chestVal("Ability stones", 8, { pheon: 1700 }, tier)).toBe(0);
    expect(chestVal("Ability stones", 8, { pheon: 1700 }, tier, { includePheons: false })).toBe(0);
    expect(columnPrice("Ability stones", { pheon: 1700 }, tier, { includePheons: true })).toBe(15300);
  });

  it("pheonGold: a pheon price wins, else 8.5 BC at the blue-crystal price, else 0", () => {
    expect(pheonGold({ pheon: 2000, "blue-crystal": 200 })).toBe(2000);
    expect(pheonGold({ "blue-crystal": 200 })).toBe(1700);
    expect(pheonGold({})).toBe(0);
    expect(pheonGold({ pheon: Number.NaN })).toBe(0);
    expect(pheonGold({ "blue-crystal": -5 })).toBe(0);
  });

  it("lists the Ability stones row as excluded when off and exchange-priced when on", () => {
    const row = (prices: Record<string, number>, includePheons?: boolean) =>
      hellKeyColumnPrices("hell-key-of-destiny-vi", prices, { includePheons }).find(
        (c) => c.column === "Ability stones",
      )!;
    expect(row({ "blue-crystal": 200 })).toEqual({ column: "Ability stones", slug: "pheon", perUnit: 0, source: "excluded" });
    expect(row({ "blue-crystal": 200 }, true)).toEqual({ column: "Ability stones", slug: "pheon", perUnit: 15300, source: "exchange" });
    // On but unpriced (no exchange rate, no pheon price): the existing no-data source.
    expect(row({}, true)).toEqual({ column: "Ability stones", slug: "pheon", perUnit: 0, source: "—" });
  });

  it("raises every key EV in buildPriceMap when on with an exchange rate", () => {
    const off = buildPriceMap(NAE, { blueCrystalGold: 200 });
    const on = buildPriceMap(NAE, { blueCrystalGold: 200, includePheons: true });
    for (const slug of keys) expect(on[slug]).toBeGreaterThan(off[slug]);
  });

  it("leaves the map unchanged when on without an exchange rate or pheon price", () => {
    expect(buildPriceMap(NAE, { includePheons: true })).toEqual(buildPriceMap(NAE));
  });

  it("moving the BC layer before the key EVs is value-neutral while off", () => {
    const plain = buildPriceMap(NAE);
    const withBc = buildPriceMap(NAE, { blueCrystalGold: 200 });
    for (const slug of keys) expect(withBc[slug]).toBe(plain[slug]);
  });

  it("a user pheon price drives the key EVs and wins over the BC derivation", () => {
    const own = { ...NAE, pheon: 3000 };
    const viaBc = buildPriceMap(NAE, { blueCrystalGold: 200, includePheons: true });
    const withOverride = buildPriceMap(own, { blueCrystalGold: 200, includePheons: true });
    expect(withOverride["pheon"]).toBe(3000);
    for (const slug of keys) {
      expect(withOverride[slug]).toBeGreaterThan(viaBc[slug]); // 3,000 > 1,700 per pheon
      // Only the pheon price reaches the keys, so the exchange rate no longer matters.
      expect(buildPriceMap(own, { includePheons: true })[slug]).toBe(withOverride[slug]);
    }
  });

  it("drops the Pheons excluded note and prices the chest when on", () => {
    const map = buildPriceMap(NAE, { blueCrystalGold: 200, includePheons: true });
    const f = hellKeyBreakdown("hell-key-of-destiny-vi", map, { includePheons: true })!.floors.find(
      (x) => x.range === "100",
    )!;
    const stones = f.candidates.find((c) => c.column === "Ability stones")!;
    expect(stones.gold).toBe(220 * 9 * 1700);
    expect(stones.note).toBeNull();
  });
});
