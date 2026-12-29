import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render } from "svelte/server";
import HellRewards from "../src/lib/components/packs/HellRewards.svelte";
import { app } from "../src/lib/app.svelte";
import { hellPick } from "../src/lib/packs/hellPick.svelte";
import { hellSettings } from "../src/lib/packs/hellSettings.svelte";
import { tokenView } from "../src/lib/packs/tokenView.svelte";
import fixture from "./fixtures/tjw-nae-prices.json";

beforeEach(() => {
  app.region = "nae";
  app.status = "ok";
  app.payload = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    regions: { nae: { prices: fixture.prices, source_valid_at: new Date().toISOString() } },
    bundles: {},
  } as unknown as typeof app.payload;
  hellSettings.setIncludePheons(false);
  hellSettings.setTapOverride("nae", {});
  tokenView.set("gold");
  hellPick.show("hell-key-of-destiny-vi", "Rare", "50 - 59");
});
afterEach(() => tokenView.set("gold"));

const page = (): string => render(HellRewards).body;
const rows = (body: string): string[] => body.slice(body.indexOf("<tbody")).match(/<tr[\s\S]*?<\/tr>/g) ?? [];
const row = (body: string, name: string): string => rows(body).find((r) => r.includes(`>${name}<`))!;

describe("HellRewards", () => {
  it("opens on the newest Hell Key, Rare, floor 50 to 59, with the floor's odds", () => {
    const body = page();
    expect(body).toMatch(/<option value="hell-key-of-destiny-vi" selected[^>]*>1750 Hell Key/);
    expect(body).toMatch(/<option value="50 - 59" selected[^>]*>50 - 59 \(28\.1%\)/);
    expect(rows(body)[0]).toMatch(/class="[^"]*\bbest\b/);
    expect(body).toContain("Guaranteed with every chest:");
  });

  it("turns Wealth +1 on for one chest only", () => {
    hellPick.toggleWealth("Gold");
    const body = page();
    expect(row(body, "Gold")).toContain('aria-pressed="true"');
    expect(row(body, "Gold")).toContain("×10");
    expect(body.match(/aria-pressed="true"/g)).toHaveLength(1);
    hellPick.toggleWealth("Gold");
    expect(page()).not.toContain('aria-pressed="true"');
  });

  it("clears Wealth +1 when the floor or key changes, but not the rarity", () => {
    hellPick.toggleWealth("Gold");
    hellPick.setRarity("Epic");
    expect(hellPick.wealth).toEqual({ Gold: true });
    hellPick.setFloor("60 - 69");
    expect(hellPick.wealth).toEqual({});
    hellPick.setFloor("50 - 59"); // coming back is a new run: the old altar must not come back with it
    expect(hellPick.wealth).toEqual({});
    hellPick.toggleWealth("Fusions");
    hellPick.setKey("hell-key-of-destiny-iv");
    hellPick.setKey("hell-key-of-destiny-vi");
    expect(hellPick.wealth).toEqual({});
    hellPick.toggleWealth("Fusions");
    hellPick.show("hell-key-of-destiny-vi", "Epic", "80 - 89");
    hellPick.show("hell-key-of-destiny-vi", "Epic", "50 - 59");
    expect(hellPick.wealth).toEqual({});
  });

  it("has no Wealth column or guaranteed line on Netherworld keys, and falls back to Rare", () => {
    hellPick.setRarity("Ancient");
    hellPick.setKey("netherworld-flame-key-vi");
    expect(hellPick.rarity).toBe("Rare");
    const body = page();
    expect(body).not.toContain("Wealth +1");
    expect(body).not.toContain("Guaranteed");
    expect(rows(body).length).toBeGreaterThan(3);
  });

  it("names only the astrogems in the chest", () => {
    expect(row(page(), "Selectable Astrogems")).toContain(">2 Epic<");
  });

  it("lists what can't be sold without a rank, and gems with their worth at the gem price", () => {
    hellPick.show("netherworld-flame-key-vi", "Rare", "80 - 89");
    for (const view of ["gold", "token"] as const) {
      tokenView.set(view);
      const body = page();
      expect(row(body, "Lv. 8 Gems")).toContain("can't be sold; 1,600,000 at the Lv. 8 gem price"); // 5 x the NA default
      for (const c of ["Lv. 8 Gems", "Engravings", "Cards"]) {
        expect(row(body, c)).toContain("Not ranked");
        expect(row(body, c)).not.toMatch(/<tr class="[^"]*\b(best|zero)\b/);
      }
      expect(body).toContain("they are not ranked by gold");
    }
    hellPick.show("hell-key-of-destiny-vi", "Rare", "80 - 89");
    expect(page()).not.toContain("they are not ranked by gold");
  });

  it("says which chests are ranked by a fixed estimate, on Gold values only", () => {
    expect(page()).toContain("Karma counts as 600 gold each and bracelets as 10");
    tokenView.set("token");
    expect(page()).not.toContain("fixed estimates");
  });

  it("dims a chest worth no gold and says why", () => {
    const stones = row(page(), "Ability stones");
    expect(stones).toMatch(/<tr class="[^"]*\bzero\b/);
    expect(stones).toContain("Pheons excluded");
    hellPick.toggleWealth("Ability stones"); // ten times the guaranteed rewards is worth something
    expect(row(page(), "Ability stones")).not.toMatch(/<tr class="[^"]*\bzero\b/);
  });

  it("shows what each chest becomes in Token values, unknown ones last", () => {
    tokenView.set("token");
    const body = page();
    expect(row(body, "Free taps")).toContain("becomes 7,750 tokens");
    expect(rows(body).at(-1)).toContain("Unknown");
    expect(rows(body).at(-1)).not.toContain("<button");
    expect(rows(body)[0]).not.toContain("Unknown");
    expect(body).toContain("Loose shards are left out");
  });
});
