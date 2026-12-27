import type { Pack } from "./types";

// The cash-shop pack registry, active and retired, first transcribed from TJW's compiled
// registry (source A: result.packs.packs[]); see git log for rotation history.
// `contents[].chest` is the chest display-name; resolve via RESOLVER in ./resolver.
export const PACKS: Pack[] = [
  {
    // Still sold in the live shop (user-verified 2026-09-09) even though TJW's dataset marks
    // it retired 2026-08-12 — his flag was not adopted.
    name: "[Limited] Adventurer's Path Package",
    slug: "adventurers-path-package",
    royalCrystalCost: 2000,
    maxPurchases: 1,
    limited: true,
    retired: false,
    contents: [
      { chest: "Artisan's Support Materials Selection Chest: Weapon", qty: 4 },
      { chest: "Artisan's Support Materials Selection Chest: Armor", qty: 4 },
      { chest: "Destiny Shard Pouch (L)", qty: 40 },
      // Corrected 2026-08-14: the pack's tier chests drop the Rare 15-per-chest Abidos variant
      // (same in-game display name as the Epic 100-pack), so 40 chests = 600 mats, not 4,000.
      { chest: "Abidos Fusion Material Chest (15)", qty: 40 },
      { chest: "Adventurer's Path Chest I — Bound Bundle", qty: 1 },
    ],
  },
  {
    name: "[Limited] Horizon Growth Support Pack I",
    slug: "horizon-growth-support-pack-i",
    frozenTotal: 1537150, // NA card value captured at retirement 2026-07-15 (EU card showed 1,590,600)
    royalCrystalCost: 5800,
    limited: true,
    retired: true,
    retiredOn: "2026-07-15",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 25 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 50 },
      { chest: "Great Destiny Leapstone Chest", qty: 60 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 60 },
      { chest: "Destiny Shard Pouch (L)", qty: 150 },
      { chest: "Glacier's Breath Chest", qty: 140 },
      { chest: "Lava's Breath Chest", qty: 100 },
    ],
  },
  {
    name: "[Limited] Horizon Growth Support Pack II",
    slug: "horizon-growth-support-pack-ii",
    frozenTotal: 738450, // NA card value captured at retirement 2026-07-15 (EU card showed 780,350)
    royalCrystalCost: 3800,
    limited: true,
    retired: true,
    retiredOn: "2026-07-15",
    contents: [
      { chest: "Destiny Destruction Stone Bundle", qty: 60 },
      { chest: "Destiny Guardian Stone Bundle", qty: 120 },
      { chest: "Destiny Leapstone Chest", qty: 30 },
      { chest: "Abidos Fusion Material Chest", qty: 20 },
      { chest: "Artisan's Support Materials Selection Chest: Weapon", qty: 5 },
      { chest: "Artisan's Support Materials Selection Chest: Armor", qty: 5 },
    ],
  },
  {
    name: "[Limited] Relic Engraving Growth Support Pack",
    slug: "limited-relic-engraving-growth",
    frozenTotal: 1769665,
    royalCrystalCost: 5400,
    limited: true,
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "Superior Abidos Fusion Material Chest", qty: 50 },
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 30 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 30 },
      { chest: "Glacier's Breath Chest", qty: 120 },
      { chest: "Lava's Breath Chest", qty: 60 },
      { chest: "Epic Astrogem Chest", qty: 2 },
      { chest: "Epic Astrogem Selector Chest", qty: 2 },
      { chest: "10k Character-Bound Gold Bars", qty: 5 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 30 },
      { chest: "Relic Combat Engraving Recipe Selection Pouch", qty: 1 },
    ],
  },
  {
    name: "[Monthly] Paradise Special Pack",
    slug: "monthly-paradise-special-pack",
    frozenTotal: 1779188,
    royalCrystalCost: 7000,
    limited: true,
    recurrence: "monthly",
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 3)", qty: 3 },
      { chest: "Legendary Netherworld Key Exchange Ticket (Season 3)", qty: 1 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 8 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 120 },
      { chest: "Abidos Fusion Material Chest", qty: 30 },
      { chest: "T4 Support Materials Selection Chest", qty: 10 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket II (Season 3)", qty: 2 },
      { chest: "Epic Hell Key of Destiny Exchange Ticket II (Season 3)", qty: 2 },
    ],
  },
  {
    // 2026-07-15 re-release of the monthly Paradise pack (same display name; the retired
    // 2026-06-10 entry above keeps its frozen history) with Season 4 tickets and a lower RC.
    name: "[Monthly] Paradise Special Pack",
    slug: "monthly-paradise-special-pack-2",
    frozenTotal: 2271242, // NA card value captured 2026-08-14 on the VI-key EVs (EU card showed 2,115,292)
    royalCrystalCost: 6300,
    limited: true,
    recurrence: "monthly",
    retired: true,
    retiredOn: "2026-08-12",
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 3 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket (Season 4)", qty: 1 },
      { chest: "Legendary Netherworld Key Exchange Ticket (Season 4)", qty: 1 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 10 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 120 },
      { chest: "Abidos Fusion Material Chest", qty: 30 },
      { chest: "T4 Support Materials Selection Chest", qty: 10 },
    ],
  },
  {
    name: "[Monthly] T4 Growth Support Pack",
    slug: "monthly-t4-growth-support",
    royalCrystalCost: 3800,
    maxPurchases: 10,
    limited: true,
    recurrence: "monthly",
    retired: false,
    contents: [
      { chest: "Destiny Leapstone Chest (100)", qty: 4 },
      { chest: "Abidos Fusion Material Chest (100)", qty: 3 },
      { chest: "Destiny Shard Pouch (1k)", qty: 100 },
      { chest: "T4 Stone Selection Chest", qty: 5 },
      { chest: "T4 Breath Selection Chest", qty: 5 },
    ],
  },
  {
    name: "[Limited] Paradise Special Pack II",
    slug: "paradise-special-pack-ii",
    frozenTotal: 711286, // NA card value captured at retirement 2026-06-24 (EU card showed 738,351)
    royalCrystalCost: 4000,
    limited: true,
    retired: true,
    retiredOn: "2026-06-24",
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 3)", qty: 2 },
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 3)", qty: 3 },
      { chest: "Legendary Netherworld Key Exchange Ticket (Season 3)", qty: 1 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 5 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 50 },
      { chest: "Abidos Fusion Material Chest", qty: 10 },
      { chest: "T4 Support Materials Selection Chest", qty: 5 },
    ],
  },
  {
    name: "[Limited] Shadow Growth Support Pack 1",
    slug: "shadow-growth-support-pack-1",
    frozenTotal: 1413600,
    royalCrystalCost: 5600,
    limited: true,
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 20 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 40 },
      { chest: "Great Destiny Leapstone Chest", qty: 60 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 50 },
      { chest: "Destiny Shard Pouch (L)", qty: 150 },
      { chest: "Glacier's Breath Chest", qty: 135 },
      { chest: "Lava's Breath Chest", qty: 85 },
    ],
  },
  {
    name: "[Limited] Shadow Growth Support Pack II",
    slug: "shadow-growth-support-pack-2",
    frozenTotal: 595050,
    royalCrystalCost: 3600,
    limited: true,
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "Destiny Destruction Stone Bundle", qty: 30 },
      { chest: "Destiny Guardian Stone Bundle", qty: 150 },
      { chest: "Destiny Leapstone Chest", qty: 30 },
      { chest: "Abidos Fusion Material Chest", qty: 15 },
      { chest: "Artisan's Support Materials Selection Chest: Weapon", qty: 5 },
      { chest: "Artisan's Support Materials Selection Chest: Armor", qty: 5 },
    ],
  },
  {
    name: "[Limited] Summer Growth Support Pack I",
    slug: "summer-growth-support-pack-i",
    frozenTotal: 2763600, // NA card value captured 2026-08-14 (EU card showed 2,416,000)
    royalCrystalCost: 7900,
    limited: true,
    retired: true,
    retiredOn: "2026-08-12",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 40 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 60 },
      { chest: "Great Destiny Leapstone Chest", qty: 65 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 100 },
      { chest: "Destiny Shard Pouch (L)", qty: 200 },
      { chest: "Glacier's Breath Chest", qty: 150 },
      { chest: "Lava's Breath Chest", qty: 100 },
    ],
  },
  {
    name: "[Limited] Summer Growth Support Pack II",
    slug: "summer-growth-support-pack-ii",
    frozenTotal: 1165500, // NA card value captured 2026-08-14 (EU card showed 1,143,750)
    royalCrystalCost: 4900,
    limited: true,
    retired: true,
    retiredOn: "2026-08-12",
    contents: [
      { chest: "Destiny Destruction Stone Bundle", qty: 50 },
      { chest: "Destiny Guardian Stone Bundle", qty: 100 },
      { chest: "Destiny Leapstone Chest", qty: 40 },
      { chest: "Abidos Fusion Material Chest", qty: 45 },
      { chest: "Artisan's Support Materials Selection Chest: Weapon", qty: 5 },
      { chest: "Artisan's Support Materials Selection Chest: Armor", qty: 5 },
    ],
  },
  // The 2026-07-15 "[Weekly] Summer Astrogem Package" entry was removed outright 2026-08-15:
  // the user confirmed no such product exists in the shop (the 2026-07-15 transcription
  // mis-modeled what is actually the [Limited] Astrogem Package, added below).
  {
    name: "[Weekly] T4 Crystallized Stone & Fusion Pack II",
    slug: "weekly-t4-crystallized-stone",
    frozenTotal: 370300,
    royalCrystalCost: 1400,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 10 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 30 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 15 },
    ],
  },
  {
    name: "[Weekly] T4 Crystallized Stone & Fusion Pack III",
    slug: "weekly-t4-crystallized-stone-3",
    frozenTotal: 574700, // NA card value captured 2026-08-14 (EU card showed 505,200)
    royalCrystalCost: 1700,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-08-12",
    contents: [
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 30 },
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 15 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 10 },
    ],
  },
  {
    name: "[Weekly] T4 Fusion & Leap Pack II",
    slug: "weekly-t4-fusion-leap-pack-2",
    frozenTotal: 164800,
    royalCrystalCost: 1300,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "Superior Abidos Fusion Material Chest", qty: 40 },
      { chest: "Great Destiny Leapstone Chest", qty: 30 },
    ],
  },
  {
    name: "[Weekly] T4 Fusion & Leap Pack III",
    slug: "weekly-t4-fusion-leap-pack-3",
    frozenTotal: 194700, // NA card value captured 2026-08-14 (EU card showed 184,700)
    royalCrystalCost: 1300,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-08-12",
    contents: [
      { chest: "Superior Abidos Fusion Material Chest", qty: 45 },
      { chest: "Great Destiny Leapstone Chest", qty: 40 },
    ],
  },
  {
    name: "[Weekly] T4 Shards & Support Materials Pack",
    slug: "weekly-t4-shards-support",
    frozenTotal: 185320,
    royalCrystalCost: 1400,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-06-10",
    contents: [
      { chest: "T4 Support Materials Selection Chest", qty: 5 },
      { chest: "Destiny Shard Pouch (L)", qty: 60 },
    ],
  },
  {
    name: "[Weekly] T4 Shards & Support Material Pack III",
    slug: "weekly-t4-shards-support-3",
    frozenTotal: 286200, // NA card value captured 2026-08-14 (EU card showed 232,170)
    royalCrystalCost: 1400,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-08-12",
    contents: [
      { chest: "T4 Support Materials Selection Chest", qty: 5 },
      { chest: "Destiny Shard Pouch (L)", qty: 65 },
    ],
  },
  {
    // 2026-07 rotation. Value is dominated by 1200 Blue Crystals ("Crystal"), priced at the F4
    // gold input / 95 (one exchange listing = 238 RC = 95 BC). The two brews are one extra
    // ilvl-1750 run each (see resolver). Recurring monthly, capped at 3 buys; not "limited".
    name: "[Monthly] 1200 Crystal Pack",
    slug: "monthly-1200-crystal-pack",
    royalCrystalCost: 2700,
    maxPurchases: 3,
    limited: false,
    recurrence: "monthly",
    retired: false,
    contents: [
      { chest: "Crystal", qty: 1200 },
      { chest: "Rest Bonus Recovery Brew", qty: 4 },
      { chest: "Aura of Resonance Recovery Brew", qty: 4 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 5 },
    ],
  },
  // --- 2026-08-12 rotation (all sales periods ended 09/16/2026 03:00). The four non-weekly
  // tiles left the shop at that sales end (TJW's 2026-09-16 capture) and are retired below. Of
  // the three [Weekly] Summer tiles, Crystallized Stone and Shards & Support were re-listed with
  // 35d timers and left the shop at that 10/21/2026 sales end (retired 2026-10-21); Fusion & Leap
  // was gone from the user's 2026-09-16 shop capture and is retired. ---
  {
    // 5 per roster. The two processing tickets are BC-store items valued off the exchange
    // input (BC_COSTS); the live store names the pick-one chest "Selection" (verified in the
    // purchase window), though TJW's dataset calls it "Selector" — both resolve identically.
    // Retired 2026-09-16 at its sales end; replaced by the [3+1] Dimensionalist Welcome Package.
    name: "[Limited] Astrogem Package",
    slug: "limited-astrogem-package",
    // Region-independent: every line is baked (astrogems, lv-3 gems) or F4-derived (the two
    // tickets at the 30,000 default seed), so NA and EU captured identically.
    frozenTotal: 256539, // card value captured 2026-09-16 (NA and EU both)
    royalCrystalCost: 1100,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-09-16",
    contents: [
      { chest: "Rare - Epic Astrogem Chest", qty: 6 },
      { chest: "Epic Astrogem Chest", qty: 1 },
      { chest: "Epic Astrogem Selection Chest", qty: 1 },
      { chest: "Astrogem Processing Reset Ticket", qty: 3 },
      { chest: "Astrogem Processing Option Refresh Ticket", qty: 3 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 25 },
    ],
  },
  {
    // Successor to the retired [Monthly] Paradise Special Pack (5,400 RC vs 6,300): Legendary
    // hell keys 1 -> 2, Elysian tickets return, Abidos chests (the Epic 100-pack) 30 -> 50,
    // support-material selection chests dropped. 3 per roster. Retired 2026-09-16 at its sales
    // end; succeeded by the smaller Paradise Special Pack II (3,000 RC, slug -ii-2) below.
    name: "Paradise Special Pack",
    slug: "paradise-special-pack",
    frozenTotal: 2347610, // NA card value captured 2026-09-16 (EU card showed 2,252,503)
    royalCrystalCost: 5400,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-09-16",
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 3 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket (Season 4)", qty: 2 },
      { chest: "Legendary Netherworld Key Exchange Ticket (Season 4)", qty: 1 },
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 4)", qty: 3 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 10 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 120 },
      { chest: "Abidos Fusion Material Chest", qty: 50 },
    ],
  },
  {
    // Choose-5-of-10 custom pack, 5 per roster. Contents stays empty; the buyer's five picks
    // come from customSelection (the engine defaults to the five highest-gold options).
    // limited: false because the in-game title carries no [Limited] banner. The 32d timer seen
    // on the purchase window 2026-08-14 turned out to be the sales end (the tile left the shop
    // at 09/16/2026 03:00), so it was a one-off sale after all: retired, no recurrence tag.
    name: "Summer Custom Pack I",
    slug: "summer-custom-pack-1",
    frozenTotal: 2249733, // NA card value captured 2026-09-16 (EU card showed 2,041,710)
    royalCrystalCost: 5200,
    maxPurchases: 5,
    limited: false,
    retired: true,
    retiredOn: "2026-09-16",
    contents: [],
    customSelection: {
      pick: 5,
      options: [
        { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 20 },
        { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 80 },
        { chest: "Great Destiny Leapstone Chest", qty: 100 },
        { chest: "Superior Abidos Fusion Material Chest", qty: 70 },
        { chest: "Destiny Shard Pouch (L)", qty: 200 },
        { chest: "Glacier's Breath Chest", qty: 150 },
        { chest: "Lava's Breath Chest", qty: 150 },
        { chest: "T4 Gem Chest (Lv. 3)", qty: 120 },
        { chest: "Legendary Netherworld Key Exchange Ticket (Season 4)", qty: 1 },
        { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 3 },
      ],
    },
  },
  {
    // Choose-4-of-8 custom pack, 5 per roster. The Abidos option is the Epic 100-pack (same
    // in-game display name as the Rare 15-pack; TJW user-confirmed which variant this is).
    // limited: false for the same reason as Summer Custom Pack I above; retired with it at the
    // 09/16/2026 sales end.
    name: "Summer Custom Pack II",
    slug: "summer-custom-pack-2",
    frozenTotal: 577749, // NA card value captured 2026-09-16 (EU card showed 572,100)
    royalCrystalCost: 2500,
    maxPurchases: 5,
    limited: false,
    retired: true,
    retiredOn: "2026-09-16",
    contents: [],
    customSelection: {
      pick: 4,
      options: [
        { chest: "Destiny Destruction Stone Bundle", qty: 20 },
        { chest: "Destiny Guardian Stone Bundle", qty: 160 },
        { chest: "Destiny Leapstone Chest", qty: 60 },
        { chest: "Abidos Fusion Material Chest", qty: 9 },
        { chest: "Artisan's Support Materials Selection Chest: Weapon", qty: 5 },
        { chest: "Artisan's Support Materials Selection Chest: Armor", qty: 5 },
        { chest: "Relic Combat Engraving Recipe Selection Pouch", qty: 1 },
        { chest: "Joyful Legendary - Epic Card Pack", qty: 10 },
      ],
    },
  },
  {
    // Successor to the retired Crystallized Stone & Fusion III (15/15/15 at 2,100 RC vs
    // 15/30/10 at 1,700). 5 per roster per week. Re-listed on 2026-09-16 with a 35d timer;
    // retired 2026-10-21 at that sales end, succeeded by its [Weekly] Autumn T4 counterpart.
    name: "[Weekly] Summer T4 Crystallized Stone & Fusion Pack",
    slug: "weekly-summer-t4-crystallized-stone",
    frozenTotal: 542850, // NA card value captured 2026-10-21 (EU card showed 464,100)
    royalCrystalCost: 2100,
    maxPurchases: 5,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-10-21",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 15 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 15 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 15 },
    ],
  },
  {
    // Successor to the retired Fusion & Leap III (60/50 vs 45/40). 5 per roster per week. The
    // only weekly NOT re-listed after the 09/16/2026 sales end: absent from the user's
    // 2026-09-16 shop capture while its two siblings showed 35d timers.
    name: "[Weekly] Summer T4 Fusion & Leap Pack",
    slug: "weekly-summer-t4-fusion-leap",
    frozenTotal: 234400, // NA card value captured 2026-09-16 (EU card showed 215,600)
    royalCrystalCost: 1300,
    maxPurchases: 5,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-09-16",
    contents: [
      { chest: "Superior Abidos Fusion Material Chest", qty: 60 },
      { chest: "Great Destiny Leapstone Chest", qty: 50 },
    ],
  },
  {
    // Successor to the retired Shards & Support III (7 chests vs 5, 50 pouches vs 65).
    // 5 per roster per week. Re-listed on 2026-09-16 with a 35d timer; retired 2026-10-21 at
    // that sales end, succeeded by its [Weekly] Autumn T4 counterpart.
    name: "[Weekly] Summer T4 Shards & Support Material Pack",
    slug: "weekly-summer-t4-shards-support",
    frozenTotal: 338150, // NA card value captured 2026-10-21 (EU card showed 348,100)
    royalCrystalCost: 1400,
    maxPurchases: 5,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-10-21",
    contents: [
      { chest: "T4 Support Materials Selection Chest", qty: 7 },
      { chest: "Destiny Shard Pouch (L)", qty: 50 },
    ],
  },
  // --- 2026-08-19 packs (all sales periods end 08/26/2026 03:00) ---
  {
    // Modeled as the full 2+1 deal (TJW 2026-08-19): the tile sells 1,000 Blue Crystals for
    // 2,100 RC with a 2-per-roster limit, and buying both grants a third 1,000-Crystal pack
    // free — so the effective deal is 4,200 RC for 3,000 Crystal, once per roster. "Crystal"
    // is Blue Crystal currency, priced at the F4 gold input / 95.
    name: "[2+1] 1000 Crystal Pack",
    slug: "2-plus-1-1000-crystal-pack",
    // Unlike every other frozen total, this one is not AH-derived: the pack is pure Blue
    // Crystal, so its value is a function of the F4 exchange input alone. Captured at the
    // app's default 30,000 seed (3,000 BC x round(30000/95)); NA and EU are identical for
    // the same reason.
    frozenTotal: 948000,
    royalCrystalCost: 4200,
    maxPurchases: 1,
    limited: true,
    retired: true,
    retiredOn: "2026-08-26",
    contents: [{ chest: "Crystal", qty: 3000 }],
  },
  {
    // Priced in Blue Crystals (not RC) — valued against the gold cost of buying 400 BC at the
    // F4 exchange. 5 pouches (1,000 stones each) per purchase, bound to roster on pickup.
    name: "[Discount] Crystallized Destiny Destruction Stone Pouch",
    slug: "discount-crystallized-destiny-destruction-stone-pouch",
    frozenTotal: 149400, // NA card value captured 2026-09-10 (EU card showed 117,000)
    blueCrystalCost: 400,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-08-26",
    contents: [{ chest: "Crystallized Destiny Destruction Stone Pouch", qty: 5 }],
  },
  {
    // 2026-10-28 re-run of the tile above (same name; the retired entry keeps its frozen
    // history): the same 5 pouches, now 350 BC instead of 400, 3 per roster. From the user's
    // purchase-window capture (pouch confirmed by pixel match). Retired 2026-11-04 at its
    // sales end.
    name: "[Discount] Crystallized Destiny Destruction Stone Pouch",
    slug: "discount-crystallized-destiny-destruction-stone-pouch-2",
    frozenTotal: 122200, // NA card value captured 2026-11-04 (EU card showed 97,400)
    blueCrystalCost: 350,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-11-04",
    contents: [{ chest: "Crystallized Destiny Destruction Stone Pouch", qty: 5 }],
  },
  {
    // Priced in Blue Crystals. Chests are bound to roster on pickup.
    name: "[Discount] Superior Abidos Fusion Material Chest",
    slug: "discount-superior-abidos-fusion",
    frozenTotal: 62400, // NA card value captured 2026-09-10 (EU card showed 71,200)
    blueCrystalCost: 150,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-08-26",
    contents: [{ chest: "Superior Abidos Fusion Material Chest", qty: 20 }],
  },
  {
    // 2026-10-28 re-run of the tile above (the retired entry keeps its frozen history): the same
    // 20 chests at 150 BC, 3 per roster. From the user's purchase-window capture (Superior, not
    // the Epic chest, by pixel match). Retired 2026-11-04 at its sales end.
    name: "[Discount] Superior Abidos Fusion Material Chest",
    slug: "discount-superior-abidos-fusion-2",
    frozenTotal: 54800, // NA card value captured 2026-11-04 (EU card showed 57,600)
    blueCrystalCost: 150,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-11-04",
    contents: [{ chest: "Superior Abidos Fusion Material Chest", qty: 20 }],
  },
  {
    // Priced in Blue Crystals. Selection chest (10 Lava's Breath or 20 Glacier's Breath)
    // defaults to the highest-gold option, as everywhere.
    name: "[Discount] T4 Breath Selection Chest",
    slug: "discount-t4-breath-selection-chest",
    frozenTotal: 158800, // NA card value captured 2026-09-10 (EU card showed 141,200)
    blueCrystalCost: 150,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-08-26",
    contents: [{ chest: "T4 Breath Selection Chest", qty: 20 }],
  },
  {
    // 2026-10-28 re-run of the tile above (the retired entry keeps its frozen history), named as
    // the shop tile reads it: the same 20 chests at 150 BC, 3 per roster. From the user's
    // purchase-window capture. Retired 2026-11-04 at its sales end.
    name: "[Discount] T4 Breath Selection Chest X20",
    slug: "discount-t4-breath-selection-chest-2",
    frozenTotal: 184000, // NA card value captured 2026-11-04 (EU card showed 155,600)
    blueCrystalCost: 150,
    maxPurchases: 3,
    limited: true,
    retired: true,
    retiredOn: "2026-11-04",
    contents: [{ chest: "T4 Breath Selection Chest", qty: 20 }],
  },
  {
    // Priced in Blue Crystals. Each chest is a 50/50 Doomfire/Blazing Lv. 3 gem, collapsed to
    // the single lv-3-gem line. TJW has no screenshot on file for this tile (x120), so neither
    // do we — the drill-down shows the image placeholder.
    name: "[Discount] T4 Gem Chest (Lv 3) x120",
    slug: "discount-t4-gem-chest-lv3-x120",
    // Lv-3 gems are a BAKED constant, not an AH price, so NA and EU capture identically.
    frozenTotal: 222000, // card value captured 2026-09-10 (NA and EU both)
    blueCrystalCost: 600,
    maxPurchases: 1,
    limited: true,
    retired: true,
    retiredOn: "2026-08-26",
    contents: [{ chest: "T4 Gem Chest (Lv. 3)", qty: 120 }],
  },
  {
    // The RC-priced sibling of the x120 tile above (same 50/50 gem chest). TJW's tile showed a
    // 7d timer on 2026-08-19, in line with the sibling [Discount] tiles' 08/26 sales end.
    name: "[Discount] T4 Gem Chest (Lv 3) x180",
    slug: "discount-t4-gem-chest-lv3",
    frozenTotal: 333000, // card value captured 2026-09-10 (NA and EU both; baked lv-3 gem price)
    royalCrystalCost: 1600,
    maxPurchases: 2,
    limited: true,
    retired: true,
    retiredOn: "2026-08-26",
    contents: [{ chest: "T4 Gem Chest (Lv. 3)", qty: 180 }],
  },
  // --- 2026-09-16 rotation (all sales periods ended 10/21/2026 03:00; all three retired that
  // day) ---
  {
    // Modeled as the full 3+1 deal (TJW 2026-09-16, the same treatment as the 2+1 Crystal
    // Pack): the tile sells one package for 3,500 RC with a 3-per-roster limit, and buying all
    // three grants a fourth free, so the effective deal is 10,500 RC for 4x the contents, once
    // per roster. Per single package: 50 Pheon, 25 Rare - Epic Astrogem Chest, 1 Processed
    // Astrogem Box, 3 Epic Astrogem Selection Chest, 10 Astrogem Processing Reset Ticket, 30 T4
    // Gem Chest (Lv. 3), 5 Ebony Cube chests (read off the purchase-window icon strip).
    // Pheons are a BC-store item (8.5 BC each, BC_COSTS); the Processed Astrogem Box (one
    // 5/4/1/1 8-cost fully cut astrogem) has no market, so its line renders as "no price".
    // Replaces the retired [Limited] Astrogem Package. Retired 2026-10-21 at its sales end.
    name: "[3+1] Dimensionalist Welcome Package",
    slug: "dimensionalist-welcome-package",
    frozenTotal: 3333020, // NA card value captured 2026-10-21 (EU card showed 3,298,440)
    royalCrystalCost: 10500,
    maxPurchases: 1,
    limited: true,
    retired: true,
    retiredOn: "2026-10-21",
    contents: [
      { chest: "Pheon", qty: 200 },
      { chest: "Rare - Epic Astrogem Chest", qty: 100 },
      { chest: "Processed Astrogem Box", qty: 4 },
      { chest: "Epic Astrogem Selection Chest", qty: 12 },
      { chest: "Astrogem Processing Reset Ticket", qty: 40 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 120 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 20 },
    ],
  },
  {
    // 5 per roster; sibling of the [3+1] pack (same 10/21 sales window). The first five lines
    // were matched by TJW against the Growth Support family art (the Horizon/Summer packs use
    // the same pouches and chests); the two x3 Collective Support Materials Selection Chests
    // are new Ancient-grade pick-1-of-5 chests read from their in-game tooltips (see resolver).
    // Retired 2026-10-21 at its sales end.
    name: "[Limited] Dimensionalist Welcome Growth Package",
    slug: "dimensionalist-welcome-growth-package",
    frozenTotal: 1127750, // NA card value captured 2026-10-21 (EU card showed 1,026,140)
    royalCrystalCost: 4100,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-10-21",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 20 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 60 },
      { chest: "Great Destiny Leapstone Chest", qty: 20 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 40 },
      { chest: "Destiny Shard Pouch (L)", qty: 50 },
      { chest: "Collective Support Materials Selection Chest: Armor", qty: 3 },
      { chest: "Collective Support Materials Selection Chest: Weapons", qty: 3 },
    ],
  },
  {
    // Second pack named Paradise Special Pack II: the June 2026 "[Limited] Paradise Special
    // Pack II" at 4,000 RC is retired under slug paradise-special-pack-ii, so this one takes a
    // -2 suffix (the in-game title of this one carries no [Limited] banner). Replaces the
    // retired Paradise Special Pack (5,400 RC) at a smaller size: no Netherworld key ticket,
    // Legendary hell key 2 -> 1, Elysian 3 -> 2, cube chests 10 -> 5, gem chests 120 -> 50,
    // Abidos chests (the Epic 100-pack) 50 -> 30. 5 per roster, purchase count resets
    // 09/30/2026. The Legendary ticket's season suffix is truncated on the in-game contents
    // list and assumed Season 4 like its siblings (TJW). Retired 2026-10-21 at its sales end;
    // succeeded by the Autumn Paradise Pack (5,100 RC).
    name: "Paradise Special Pack II",
    slug: "paradise-special-pack-ii-2",
    frozenTotal: 1120028, // NA card value captured 2026-10-21 (EU card showed 1,083,036)
    royalCrystalCost: 3000,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-10-21",
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 2 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket (Season 4)", qty: 1 },
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 4)", qty: 2 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 5 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 50 },
      { chest: "Abidos Fusion Material Chest", qty: 30 },
    ],
  },
  // --- 2026-09-30 shop check (from the user's purchase-window and contents captures; not in
  // TJW's build yet). Sales period ended 10/21/2026 03:00 and it retired that day. ---
  {
    // Weekly successor to the retired [Limited] Astrogem Package (1,100 RC): Rare - Epic chests
    // 6 -> 10, Option Refresh tickets 3 -> 2, the 25 T4 Gem Chests dropped. 5 per roster,
    // purchase count resets weekly (first reset 10/04/2026). The two processing tickets are
    // BC-store items valued off the exchange input (BC_COSTS). Retired 2026-10-21 at its sales
    // end.
    name: "[Weekly] Astrogem Package",
    slug: "weekly-astrogem-package",
    // Region-independent: every line is baked (astrogems) or F4-derived (the two tickets at the
    // 30,000 default seed), so NA and EU captured identically.
    frozenTotal: 219605, // card value captured 2026-10-21 (NA and EU both)
    royalCrystalCost: 1000,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-10-21",
    contents: [
      { chest: "Epic Astrogem Chest", qty: 1 },
      { chest: "Epic Astrogem Selection Chest", qty: 1 },
      { chest: "Astrogem Processing Reset Ticket", qty: 3 },
      { chest: "Rare - Epic Astrogem Chest", qty: 10 },
      { chest: "Astrogem Processing Option Refresh Ticket", qty: 2 },
    ],
  },
  // --- 2026-10-21 rotation (all sales periods ended 11/18/2026 04:00 and all four retired that
  // day; from the user's purchase-window captures, not in TJW's build at the time). The windows
  // show icons and quantities only, so each line was pixel-matched against the same icon in an
  // earlier pack's window; where two chests share the same art, the user's in-game tooltip
  // captures settled it. Frozen totals were captured 2026-11-20 while the upstream price feed
  // was 5 to 7 h stale (prices as of that morning UTC). ---
  {
    // Successor to the retired Paradise Special Pack II (3,000 RC): the same seven lines as the
    // 2026-08-12 Paradise Special Pack (5,400 RC) in the same order, with T4 Gem Chests
    // 120 -> 125, at 5,100 RC. 5 per roster, purchase count resets 10/31/2026. The ticket art is
    // identical across seasons, so all four tickets were confirmed "(Season 4)" from in-game
    // tooltips (Paradise Season 4 runs 07/15/2026 to 01/13/2027 per the in-game Season Period
    // on 2026-12-16; the tooltips had said 02/03/2027), as was the Abidos chest's 100
    // per chest. No [Limited] banner in-game; tagged limited like the rest of the Paradise line
    // since it is a one-off timed sale. Retired 2026-11-18 at its sales end; succeeded by the
    // Harvest Paradise Pack (2,800 RC).
    name: "Autumn Paradise Pack",
    slug: "autumn-paradise-pack",
    frozenTotal: 1724700, // NA card value captured 2026-11-20 (EU card showed 1,837,122)
    royalCrystalCost: 5100,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-11-18",
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 3 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket (Season 4)", qty: 2 },
      { chest: "Legendary Netherworld Key Exchange Ticket (Season 4)", qty: 1 },
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 4)", qty: 3 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 10 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 125 },
      { chest: "Abidos Fusion Material Chest", qty: 50 },
    ],
  },
  {
    // Sold alongside the Belgardin raid's new Vambraces equipment, but the contents are ordinary
    // T4 honing mats: the first five lines of the retired Summer Growth Support Pack I in the
    // same order, at 30/80/20/50/200. 5 per roster, no reset. No [Limited] banner in-game;
    // tagged limited like the no-banner Paradise packs since it is a one-off timed sale.
    // Retired 2026-11-18 at its sales end.
    name: "Vambraces Growth Package",
    slug: "vambraces-growth-package",
    frozenTotal: 1165000, // NA card value captured 2026-11-20 (EU card showed 941,400)
    royalCrystalCost: 4800,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-11-18",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 30 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 80 },
      { chest: "Great Destiny Leapstone Chest", qty: 20 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 50 },
      { chest: "Destiny Shard Pouch (L)", qty: 200 },
    ],
  },
  {
    // Successor to the retired Summer Crystallized Stone & Fusion weekly (15/15/15 at the same
    // 2,100 RC): Guardian pouches 15 -> 20. 5 per roster per week (first reset 10/25/2026).
    // Retired 2026-11-18 at its sales end; the 11/18 shop listed no weekly successor.
    name: "[Weekly] Autumn T4 Crystallized Stone & Fusion Pack",
    slug: "weekly-autumn-t4-crystallized-stone",
    frozenTotal: 392300, // NA card value captured 2026-11-20 (EU card showed 326,700)
    royalCrystalCost: 2100,
    maxPurchases: 5,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-11-18",
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 15 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 15 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 20 },
    ],
  },
  {
    // Successor to the retired Summer Shards & Support weekly (7 chests + 50 pouches at
    // 1,400 RC): 7 chests + 80 pouches at 1,600 RC. 5 per roster per week (first reset
    // 10/25/2026). The x7 chest's art is identical to the T4 Breath Selection Chest's (about 5x
    // cheaper); its in-game tooltip confirmed T4 Support Materials Selection Chest (25 Lava's or
    // 100 Glacier's Breath). Retired 2026-11-18 at its sales end; the 11/18 shop listed no
    // weekly successor.
    name: "[Weekly] Autumn T4 Shards & Support Material Pack",
    slug: "weekly-autumn-t4-shards-support",
    frozenTotal: 220000, // NA card value captured 2026-11-20 (EU card showed 241,440)
    royalCrystalCost: 1600,
    maxPurchases: 5,
    limited: true,
    recurrence: "weekly",
    retired: true,
    retiredOn: "2026-11-18",
    contents: [
      { chest: "T4 Support Materials Selection Chest", qty: 7 },
      { chest: "Destiny Shard Pouch (L)", qty: 80 },
    ],
  },
  // --- 2026-11-18 rotation (from the user's 2026-11-20 purchase-window and tooltip captures;
  // TJW's 2026-11-18 catalog has the same pack names, prices, caps and quantities, but leaves the
  // astrogem and support chests unpriced). None carries a [Limited] banner in-game; all are
  // tagged limited because each is a one-off timed sale. ---
  {
    // Successor to the retired Autumn Paradise Pack (5,100 RC): the six lines of the retired
    // Paradise Special Pack II (3,000 RC, slug -ii-2) in the same order, with Elysian tickets
    // 2 -> 3 and Abidos chests 30 -> 20, at 2,800 RC. Every icon pixel-matches that window. The
    // tooltips confirmed the Legendary ticket is Season 4 (the art is identical across seasons;
    // the other two tickets are assumed Season 4 with it, one Paradise season) and the Abidos
    // chest is the Epic 100-per-chest one.
    // 5 per roster, purchase count resets 11/30/2026, sales end 12/16/2026. Retired 2026-12-16
    // at its sales end (gone from the user's 12/16 shop capture); succeeded by the Winter
    // Paradise Pack. Frozen on reset day while the feed was paused for maintenance, so the total
    // carries the pre-maintenance prices (about 06:00Z) at the 28,000 exchange seed.
    name: "Harvest Paradise Pack",
    slug: "harvest-paradise-pack",
    frozenTotal: 844490, // NA card value captured 2026-12-16 (EU card showed 833,586)
    royalCrystalCost: 2800,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-12-16",
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 2 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket (Season 4)", qty: 1 },
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 4)", qty: 3 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 5 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 50 },
      { chest: "Abidos Fusion Material Chest", qty: 20 },
    ],
  },
  {
    // Raid clear pack, 1 per roster, sales end 01/13/2027. Its one item, the Vestiges of the End
    // Clear Celebration Chest (Normal): Level 1, opens after a [Normal] Vestiges of the End
    // Level 1 clear and holds that level's rewards plus the Level 2 chest, which opens after the
    // Level 2 clear. These lines are both chests' tooltips added together, so the value assumes
    // both clears (as TJW's does). The two astrogem chests carry the same in-game names and art
    // as the ones already priced, so they take the same values (DECISIONS 2026-11-20): the picked
    // epic at 43,000, and the fixed epic at the Jump-Up's 75,000. The fixed epic is a different
    // item ID from the Jump-Up's (roster-bound, not character-bound) with the same description
    // (pick an Offense or Support astrogem selection chest). TJW leaves these and the support
    // chest unpriced.
    name: "(Normal) Vestiges of the End Clear Pack",
    slug: "vestiges-of-the-end-normal-clear-pack",
    royalCrystalCost: 2000,
    maxPurchases: 1,
    limited: true,
    retired: false,
    contents: [
      { chest: "10,000 Bound Gold Bars", qty: 10 },
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 10 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 30 },
      { chest: "Great Destiny Leapstone Chest", qty: 10 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 20 },
      { chest: "Destiny Shard Pouch (M)", qty: 50 },
      { chest: "T4 Support Materials Selection Chest III", qty: 15 },
      { chest: "Fixed Epic Astrogem Selection Chest", qty: 1 },
      { chest: "Epic Astrogem Selection Chest", qty: 5 },
      { chest: "Astrogem Processing Reset Ticket", qty: 5 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 50 },
    ],
  },
  {
    // The Hard version of the pack above, built the same way from the (Hard) Level 1 and Level 2
    // chest tooltips: 20,000-gold bars and twice the stones, support chests, astrogem lines and
    // gem chests, with 2.5x the leapstone and Abidos chests and 2.4x the shard pouches. 1 per
    // roster, sales end 01/13/2027.
    name: "(Hard) Vestiges of the End Clear Pack",
    slug: "vestiges-of-the-end-hard-clear-pack",
    royalCrystalCost: 3800,
    maxPurchases: 1,
    limited: true,
    retired: false,
    contents: [
      { chest: "20,000 Bound Gold Bars", qty: 10 },
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 20 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 60 },
      { chest: "Great Destiny Leapstone Chest", qty: 25 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 50 },
      { chest: "Destiny Shard Pouch (M)", qty: 120 },
      { chest: "T4 Support Materials Selection Chest III", qty: 30 },
      { chest: "Fixed Epic Astrogem Selection Chest", qty: 2 },
      { chest: "Epic Astrogem Selection Chest", qty: 10 },
      { chest: "Astrogem Processing Reset Ticket", qty: 10 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 100 },
    ],
  },
  {
    // 5 per roster, sales end 12/09/2026. Identified by pixel match: the x200 and x20 cells
    // against the T4 Gem Chest (Lv. 3) and Astrogem Processing Reset Ticket in earlier windows,
    // the x5 chest against the Fixed Epic Astrogem Selection Chest icon in the Vestiges tooltips;
    // its own tooltip (user capture 2026-11-20) then confirmed that exact name, Bound to Roster,
    // a pick of one Attack or Support Epic Astrogem Selection Chest. TJW labels it "Fixed Epic
    // Astrogem Selection Chest (Attack/Support)" and leaves it unpriced; it takes the Jump-Up
    // chest's 75,000 here, like the Vestiges ones (DECISIONS 2026-11-20). Retired 2026-12-09 at
    // its sales end (gone from the user's 12/09 shop capture). Its 20 reset tickets are priced in
    // BC, so the frozen total carries the 28,000 exchange seed that was live at the freeze.
    name: "Shimmering Gem Pack",
    slug: "shimmering-gem-pack",
    frozenTotal: 1227880, // NA card value captured 2026-12-09 (EU card showed 1,244,280)
    royalCrystalCost: 4200,
    maxPurchases: 5,
    limited: true,
    retired: true,
    retiredOn: "2026-12-09",
    contents: [
      { chest: "T4 Gem Chest (Lv. 3)", qty: 200 },
      { chest: "Fixed Epic Astrogem Selection Chest", qty: 5 },
      { chest: "Astrogem Processing Reset Ticket", qty: 20 },
    ],
  },
  // --- 2026-12-16 rotation (from the user's 2026-12-16 Packages and purchase-window captures;
  // TJW's build of that morning predates the reset and does not list it). The other new tile,
  // [Recommended] Memories of Winter (3,800 RC), is cosmetic and skipped. ---
  {
    // Successor to the retired Harvest Paradise Pack: its first five lines, same quantities, with
    // the 20 Abidos Fusion Material Chests dropped, at 2,500 RC (was 2,800). Every cell
    // pixel-matches Harvest's window (0.00 mean abs diff; the next-best cell scores 40+). The
    // tickets are Season 4 (user 2026-12-16; the in-game Season Period ends 01/13/2027).
    // 5 per roster, no purchase-count reset shown, sales end 12/30/2026.
    name: "Winter Paradise Pack",
    slug: "winter-paradise-pack",
    royalCrystalCost: 2500,
    maxPurchases: 5,
    limited: true,
    retired: false,
    contents: [
      { chest: "Epic Hell Key of Destiny Exchange Ticket (Season 4)", qty: 2 },
      { chest: "Legendary Hell Key of Destiny Exchange Ticket (Season 4)", qty: 1 },
      { chest: "Elysian Attempt +1 Exchange Ticket (Season 4)", qty: 3 },
      { chest: "(NEW) Ebony Cube Entrance Ticket Selection Chest II", qty: 5 },
      { chest: "T4 Gem Chest (Lv. 3)", qty: 50 },
    ],
  },
  // --- 2026-12-27 additions (from the user's purchase-window, tooltip and View Details captures of
  // that day; TJW's 2026-12-26 build lists the same contents). ---
  {
    // Every chest name confirmed on its in-game tooltip. The fixed epic is a pick of one Attack or
    // Support Epic Astrogem Selection Chest, Bound to Roster, as in the retired Shimmering Gem Pack,
    // and takes the same 75,000 (DECISIONS 2026-11-20). The reset tickets are priced in BC, so they
    // follow the exchange input. 5 per roster, no purchase-count reset shown, sales end 01/06/2027.
    name: "Winter Gem Pack",
    slug: "winter-gem-pack",
    royalCrystalCost: 2500,
    maxPurchases: 5,
    limited: true,
    retired: false,
    contents: [
      { chest: "T4 Gem Chest (Lv. 3)", qty: 120 },
      { chest: "Fixed Epic Astrogem Selection Chest", qty: 3 },
      { chest: "Astrogem Processing Reset Ticket", qty: 20 },
    ],
  },
  {
    // Chest names and per-chest amounts (1,000 / 1,000 / 20 / 20) read from the View Details list.
    // 5 per roster, no purchase-count reset shown, sales end 01/06/2027.
    name: "Winter Growth Package",
    slug: "winter-growth-package",
    royalCrystalCost: 3800,
    maxPurchases: 5,
    limited: true,
    retired: false,
    contents: [
      { chest: "Crystallized Destiny Destruction Stone Pouch", qty: 20 },
      { chest: "Crystallized Destiny Guardian Stone Pouch", qty: 60 },
      { chest: "Great Destiny Leapstone Chest", qty: 20 },
      { chest: "Superior Abidos Fusion Material Chest", qty: 20 },
      { chest: "Destiny Shard Pouch (L)", qty: 50 },
    ],
  },
];
