import { app } from "../app.svelte";
import { load, save } from "../storage";
import { overrides } from "./overrides.svelte";
import { KOREA_FALLBACK, type KoreaPrices } from "./data/tokenConversion";
import { ANCHOR_SLUG, parseKorea, tokenUnits, type TokenUnits } from "./tokenValues";

// TheJungleWalrus publishes Korea's daily average prices (Smilegate's Open API) as a small file.
const KOREA_URL = "https://thejunglewalrus.github.io/hell-rewards-picker-kr/korea_prices.json";
const REFRESH_MS = 6 * 3_600_000; // the file changes once a day
const RETRY_MS = 10 * 60_000;

/** "gold": today's market prices. "token": the Part 2 estimate (tokenValues.ts). */
export type ValueChoice = "gold" | "token";

/**
 * The site-wide Gold / Token values switch. Gold is the default and the choice is remembered in
 * `csv.view`. `on` is what every page reads: true only while Token values are picked AND can be
 * worked out, so a region with no Superior Abidos price shows gold (TokenNote says why) instead of
 * a page of zeros. The Korean prices are fetched only once somebody picks Token values.
 */
class TokenView {
  choice = $state<ValueChoice>(load("csv.view") === "token" ? "token" : "gold");
  #file = $state.raw<KoreaPrices | null>(null);
  #lastTry = -Infinity;
  #lastOk = -Infinity;

  /** The daily file's prices, or the built-in ones until it loads. */
  get korea(): KoreaPrices {
    return this.#file ?? KOREA_FALLBACK;
  }

  units = $derived.by<TokenUnits | null>(() => {
    if (this.choice !== "token") return null;
    const anchor = overrides.forRegion(app.region)[ANCHOR_SLUG] ?? app.snapshot?.prices[ANCHOR_SLUG];
    return tokenUnits(anchor, this.korea);
  });

  get on(): boolean {
    return this.units !== null;
  }

  set(choice: ValueChoice): void {
    this.choice = choice;
    save("csv.view", choice === "token" ? choice : null);
  }

  /** Fetches the Korean prices when they are due: every 6 hours, or 10 minutes after a failure. */
  async refreshKorea(now: number, fetchImpl: typeof fetch = fetch): Promise<void> {
    if (now - this.#lastOk < REFRESH_MS || now - this.#lastTry < RETRY_MS) return;
    this.#lastTry = now;
    try {
      const res = await fetchImpl(KOREA_URL, { signal: AbortSignal.timeout(8_000) });
      const parsed = res.ok ? parseKorea(await res.json()) : null;
      if (!parsed) return;
      this.#file = parsed;
      this.#lastOk = now;
    } catch {
      /* offline or blocked: keep the prices already in use */
    }
  }
}

export const tokenView = new TokenView();
