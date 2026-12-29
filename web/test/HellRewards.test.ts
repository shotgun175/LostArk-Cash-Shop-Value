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
    hellPick.floor = "60 - 69";
    expect(hellPick.wealth).toEqual({});
    hellPick.toggleWealth("Fusions");
    expect(hellPick.wealth).toEqual({ Fusions: true }); // the old floor's buttons don't come back with it
    hellPick.setKey("hell-key-of-destiny-iv");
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
