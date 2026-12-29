// Every valued page rendered with Token values on, against the same pages on Gold values.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render } from "svelte/server";
import { app } from "../src/lib/app.svelte";
import { tokenView } from "../src/lib/packs/tokenView.svelte";
import { hellSettings } from "../src/lib/packs/hellSettings.svelte";
import PacksPanel from "../src/lib/components/packs/PacksPanel.svelte";
import MarisShop from "../src/lib/components/packs/MarisShop.svelte";
import JumpUpBoost from "../src/lib/components/packs/JumpUpBoost.svelte";
import HellKeyMath from "../src/lib/components/packs/HellKeyMath.svelte";
import PriceEdit from "../src/lib/components/packs/PriceEdit.svelte";
import TokenNote from "../src/lib/components/TokenNote.svelte";
import PackPage from "../src/routes/pack/[slug]/+page.svelte";
import { PACKS } from "../src/lib/packs/data/packs";
import fixture from "./fixtures/tjw-nae-prices.json";

const setPrices = (prices: Record<string, number>): void => {
  app.region = "nae";
  app.status = "ok";
  app.payload = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    regions: { nae: { prices, source_valid_at: new Date().toISOString() } },
    bundles: {},
  } as unknown as typeof app.payload;
};

beforeEach(() => {
  setPrices(fixture.prices);
  hellSettings.setIncludePheons(false);
  tokenView.set("token");
});
afterEach(() => {
  tokenView.set("gold");
  vi.useRealTimers();
});

/** The page's text on Token values, then on Gold values. */
function both(draw: () => { body: string }): [token: string, gold: string] {
  const token = draw().body;
  tokenView.set("gold");
  const gold = draw().body;
  tokenView.set("token");
  return [token, gold];
}
const pack = (slug: string) => () => render(PackPage, { props: { data: { pack: PACKS.find((p) => p.slug === slug)! } } as never });

describe("pages on Token values", () => {
  it("Packs: says what items become and offers no price edits", () => {
    const [token, gold] = both(() => render(PacksPanel));
    expect(token).toContain("Lumenter Fusion Material");
    expect(token).not.toContain('class="price-btn');
    expect(gold).not.toContain("token-line");
    expect(gold).toContain('class="price-btn');
  });

  it("a pack page: removed brews count 0, and the note names only what the total leaves out", () => {
    const [token, gold] = both(pack("monthly-1200-crystal-pack"));
    expect(token.match(/removed in Korea/g)).toHaveLength(2);
    expect(token).toContain("becomes 6,000 tokens");
    expect(token).not.toContain("Not counted");
    expect(gold).toContain("Destiny Shard");
  });

  it("a retired pack page: its total is frozen gold, so nothing is said to be left out", () => {
    const retired = PACKS.find((p) => p.slug === "limited-astrogem-package")!;
    expect(retired.retired).toBe(true);
    const [token] = both(pack(retired.slug));
    expect(token).not.toContain("Not counted, value after Part 2 unknown");
    expect(token).toContain("today's Token values");
  });

  it("Mari's Shop: unknown items have no value and no saving", () => {
    const [token, gold] = both(() => render(MarisShop));
    expect(token).toContain("Token value");
    expect(token).toContain("unknown after Part 2");
    expect(gold).not.toContain("unknown after Part 2");
  });

  it("Jump-Up: the aura is unknown, the blessing keeps its no-price label", () => {
    const [token] = both(() => render(JumpUpBoost));
    expect(token).toContain("unknown after Part 2");
    expect(token).toContain("no price");
  });

  it("Hell Key math: hides the tap panel and labels each column's fate", () => {
    const [token, gold] = both(() => render(HellKeyMath));
    expect(gold).toContain("Override");
    expect(token).not.toContain("Override");
    expect(token).toContain("count as 0 in these averages");
    expect(token).toContain("src-silver");
    expect(token).toContain("src-removed");
    expect(token).toContain("src-unknown");
    expect(gold).not.toContain("src-silver");
  });

  it("a computed price explains itself as an estimate, not by today's mat prices", () => {
    const [token, gold] = both(() => render(PriceEdit, { props: { slug: "ebony-cube-4th-unlock", value: 100 } }));
    expect(token).toContain("An estimate for after Part 2");
    expect(gold).toContain("current mat prices");
  });
});

describe("TokenNote", () => {
  it("gives the token's worth, the date of the Korean prices, and warns when they are old", () => {
    vi.useFakeTimers({ now: Date.parse("2026-12-28T12:00:00Z") });
    app.now = Date.now();
    const fresh = render(TokenNote).body;
    expect(fresh).toMatch(/1 bound token ≈ .*\d+\.\d.*gold saved/);
    expect(fresh).toContain("Korean prices from Dec 27 that");
    app.now = Date.parse("2027-01-05T00:00:00Z");
    expect(render(TokenNote).body).toContain("Dec 27 (getting old)");
  });

  it("is empty on Gold values, and explains itself when there is nothing to scale by", () => {
    tokenView.set("gold");
    expect(render(TokenNote).body).not.toContain("<section");
    tokenView.set("token");
    setPrices({ "destiny-leapstone": 10 });
    expect(render(TokenNote).body).toContain("still showing gold values");
  });
});
