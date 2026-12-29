import type { Region } from "../api";
import type { TapOverrides } from "./tapPrices";
import { load, save } from "../storage";

/** Provenance of the hell/netherworld reward tables, shown on the Hell Key tab. */
export const REWARD_DATA_VINTAGE = "sekwahar Season-4 datamine, 2026-07-30";

/**
 * Rarity picker options, in game order. "Actual" is the default view: every key is weighted by
 * its own rarity, exactly as the tab behaved before the picker existed. The seven names match
 * the probability-table columns in data/hellRewards.ts (Netherworld tiers carry only three of
 * them; the engine falls back to the key's own rarity and flags that as `rarityClamped`).
 */
export const RARITY_OPTIONS: readonly string[] = [
  "Actual",
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Relic",
  "Ancient",
];

/**
 * Hell Key math settings. Three independent knobs:
 *   rarity        what-if rarity to weight every key's floors by; "Actual" = each key's own.
 *                 SESSION-ONLY on purpose: a what-if is a lens, not a preference, so every
 *                 page load starts back at "Actual" (user 2026-08-03)
 *   tapOverride   per-region manual override of the special-hone tap prices (see tapPrices.ts)
 *   includePheons value Ability stones at 9 pheons each (else 0) in every key EV, here and in
 *                 pack values (TJW 2026-10-21, adopted 2026-10-25). Global, not per region (the
 *                 pheon PRICE stays per region); default off
 * Storage keys: csv.hellPheons ("1" when on, "0" when off, so no parse guard), csv.tap.<region>
 * (JSON TapOverrides). Wealth +1 is set per chest on the Hell rewards page (hellPick.svelte.ts).
 */
class HellSettings {
  rarity = $state<string>("Actual");
  tapOverride = $state<Record<Region, TapOverrides>>({ nae: {}, euc: {} });
  includePheons = $state<boolean>(false);

  constructor() {
    // Drop the keys earlier builds persisted: the what-if rarity and the tab-wide Wealth checkbox.
    save("csv.hellRarity", null);
    save("csv.hellWealth", null);
    this.tapOverride = { nae: this.loadTap("nae"), euc: this.loadTap("euc") };
    this.includePheons = load("csv.hellPheons") === "1";
  }

  private loadTap(r: Region): TapOverrides {
    try {
      const v = JSON.parse(load(`csv.tap.${r}`) ?? "{}");
      if (!v || typeof v !== "object") return {};
      // Keep only finite, non-negative tap prices. A field cleared mid-edit is NaN in memory
      // and persists as null; dropping it lets a reload land unchecked, not ticked-and-blank.
      const clean: TapOverrides = { ...v };
      for (const kind of ["transferred", "circulated"] as const) {
        const n: unknown = clean[kind];
        if (!(typeof n === "number" && Number.isFinite(n) && n >= 0)) delete clean[kind];
      }
      return clean;
    } catch {
      return {};
    }
  }

  private persistTap(r: Region): void {
    save(`csv.tap.${r}`, JSON.stringify(this.tapOverride[r]));
  }

  setRarity(r: string): void {
    if (!RARITY_OPTIONS.includes(r)) return;
    this.rarity = r;
  }

  setIncludePheons(on: boolean): void {
    this.includePheons = on;
    save("csv.hellPheons", on ? "1" : "0");
  }

  setTapOverride(region: Region, o: TapOverrides): void {
    this.tapOverride = { ...this.tapOverride, [region]: o };
    this.persistTap(region);
  }
}

export const hellSettings = new HellSettings();
