import { describe, it, expect, beforeEach, vi } from "vitest";
import { KOREA_FALLBACK, KOREA_ITEMS } from "../src/lib/packs/data/tokenConversion";
import fixture from "./fixtures/tjw-nae-prices.json";

const mem = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
} as unknown as Storage;

/** The store, the app and the price layers from one fresh module graph. */
async function fresh(prices: Record<string, number> = fixture.prices) {
  vi.resetModules();
  const { app } = await import("../src/lib/app.svelte");
  const { tokenView } = await import("../src/lib/packs/tokenView.svelte");
  const { overrides } = await import("../src/lib/packs/overrides.svelte");
  const { layeredPrices } = await import("../src/lib/packs/prices.svelte");
  app.region = "nae";
  app.status = "ok";
  app.payload = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    regions: { nae: { prices, source_valid_at: new Date().toISOString() } },
    bundles: {},
  } as unknown as typeof app.payload;
  return { app, tokenView, overrides, layeredPrices };
}

const file = (lumenter: number, date = "2026-12-29") => ({
  date,
  items: Object.fromEntries(KOREA_ITEMS.map((k) => [k, { average: k === "lumenter-fusion-material" ? lumenter : KOREA_FALLBACK.items[k], bundle: 1 }])),
});
const reply = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body }) as Response);

beforeEach(() => mem.clear());

describe("tokenView", () => {
  it("defaults to Gold values, remembers Token values, and forgets them again", async () => {
    const a = await fresh();
    expect([a.tokenView.choice, a.tokenView.on]).toEqual(["gold", false]);
    a.tokenView.set("token");
    expect(mem.get("csv.view")).toBe("token");
    const b = await fresh();
    expect([b.tokenView.choice, b.tokenView.on]).toEqual(["token", true]);
    b.tokenView.set("gold");
    expect(mem.has("csv.view")).toBe(false);
  });

  it("re-prices the one map every page reads, and puts it back", async () => {
    const { tokenView, layeredPrices } = await fresh();
    const gold = layeredPrices();
    tokenView.set("token");
    const token = layeredPrices();
    expect(token["superior-abidos-fusion-material"]).toBeCloseTo(gold["superior-abidos-fusion-material"], 9);
    expect(token["great-destiny-leapstone"]).not.toBeCloseTo(gold["great-destiny-leapstone"], 1);
    tokenView.set("gold");
    expect(layeredPrices()).toEqual(gold);
  });

  it("scales by the user's own Superior Abidos price", async () => {
    const { tokenView, overrides } = await fresh();
    tokenView.set("token");
    overrides.set("nae", "superior-abidos-fusion-material", 1313);
    expect(tokenView.units!.unit["great-ember"]).toBeCloseTo(5244, 6);
  });

  it("stays on gold when there is nothing to scale by", async () => {
    const { tokenView, layeredPrices } = await fresh({ "destiny-leapstone": 10 });
    const gold = layeredPrices();
    tokenView.set("token");
    expect(tokenView.on).toBe(false);
    expect(layeredPrices()).toEqual(gold);
  });
});

describe("refreshKorea", () => {
  it("uses the built-in prices until the file loads, then the file's, every 6 hours", async () => {
    const { tokenView } = await fresh();
    expect(tokenView.korea).toEqual(KOREA_FALLBACK);
    const get = reply(file(100));
    await tokenView.refreshKorea(0, get);
    expect(tokenView.korea).toMatchObject({ date: "2026-12-29", items: { "lumenter-fusion-material": 100 } });
    await tokenView.refreshKorea(5 * 3_600_000, get);
    expect(get).toHaveBeenCalledTimes(1);
    await tokenView.refreshKorea(6 * 3_600_000, get);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["a failed request", vi.fn(async () => { throw new Error("offline"); })],
    ["an error page", reply(file(100), false)],
    ["a file with a price missing", reply({ date: "2026-12-29", items: {} })],
  ])("keeps the prices in use after %s, and retries in 10 minutes", async (_name, get) => {
    const { tokenView } = await fresh();
    await tokenView.refreshKorea(0, get as unknown as typeof fetch);
    expect(tokenView.korea).toEqual(KOREA_FALLBACK);
    await tokenView.refreshKorea(9 * 60_000, get as unknown as typeof fetch);
    expect(get).toHaveBeenCalledTimes(1);
    await tokenView.refreshKorea(10 * 60_000, get as unknown as typeof fetch);
    expect(get).toHaveBeenCalledTimes(2);
  });
});
