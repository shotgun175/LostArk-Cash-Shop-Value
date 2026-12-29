<script lang="ts">
  import { app } from "$lib/app.svelte";
  import { tokenView } from "$lib/packs/tokenView.svelte";
  import { koreaDay, koreaIsOld } from "$lib/packs/tokenValues";
  import { NEW_ITEM_NAMES } from "$lib/packs/data/tokenConversion";
  import ItemIcon from "./ItemIcon.svelte";

  // Shown under the header on every valued page while Token values are picked: what the numbers
  // are, what one token is worth, and where that comes from.
  const units = $derived(tokenView.units);
  const day = $derived(koreaDay(tokenView.korea.date));
  const old = $derived(koreaIsOld(tokenView.korea.date, app.now));
  const one = (n: number): string => n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
</script>

{#if units}
  <section class="tn" aria-label="About Token values">
    <ItemIcon slug="exchange-token" size={34} />
    <div class="body">
      <p class="main"><b>1 bound token ≈ <span class="num">{one(units.unit["exchange-token"])}</span> gold saved.</b> <span class="long">Estimated values after Part 2, the update planned here for January 2027. It turns many honing materials into tokens you spend at an in-game shop.</span><span class="short">A rough estimate for after the January 2027 update (Part 2).</span></p>
      <p class="sub" class:old>A rough estimate: Korea's rates, and Korean prices from {day}{old ? " (getting old)" : ""} that still move a lot day to day. NA and EU rates are not announced yet.</p>
      <details>
        <summary><span class="long">What tokens buy, and how this works</span><span class="short">How this works</span></summary>
        <p class="sub in">Values show what each item could be worth after Part 2, using Korea's rates and Korean prices from {day} that still move a lot day to day. NA and EU rates are not announced yet.</p>
        <table>
          <thead><tr><th>Token shop trade</th><th class="right">Gold saved per token</th></tr></thead>
          <tbody>
            {#each units.trades as t (t.item)}
              <tr class:best={t.best}>
                <td>{t.tokens} tokens for {t.count} {NEW_ITEM_NAMES[t.item][t.count === 1 ? 0 : 1]}{#if t.best}<span class="tag">best</span>{/if}</td>
                <td class="right num">{one(t.goldPerToken)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
        <ul>
          <li>Part 2 is the update planned here for January 2027. It turns most honing materials into new ones, or into tokens you spend at an in-game shop.</li>
          <li>Bound tokens can't be sold, so a token counts as the gold it saves you on the best of these three trades.</li>
          <li>Korea's prices are scaled by what Superior Abidos costs here against what it became there, Lumenter Fusion Material. If prices here move differently, real values will too. Breaths are the least certain.</li>
          <li>Hell keys count as opened before Part 2 with the rewards kept, because Korea deleted unused Season 4 keys. Their Karma, bracelets and loose shards count as 0, because their value is unknown.</li>
          <li>Cube tickets count as taken out of their chest before Part 2.</li>
          <li>Gems, astrogems, engravings and gold keep today's price. That may be too high for bound gems, which can't be fused in Korea.</li>
          <li>Blue Crystals and Astrogem reset tickets count at today's rate on the F4 currency exchange. That exchange closes January 13, and the rate after that is not known.</li>
          <li>Some items gave more tokens when they were not bound to a character. We always use the lower, character-bound rate.</li>
          <li>Items with no known rate show as unknown and are not counted.</li>
          <li>Korean prices are daily averages from Smilegate's Open API, published by TheJungleWalrus, who also compiled the conversion rates.</li>
        </ul>
      </details>
    </div>
  </section>
{:else if tokenView.choice === "token" && app.status === "ok"}
  <section class="tn" aria-label="About Token values">
    <p class="main">Token values need a Superior Abidos Fusion Material price above 0 to scale by, so this page is still showing gold values.</p>
  </section>
{/if}

<style>
  .tn { display: flex; align-items: flex-start; gap: 12px; margin: 10px 0 12px; padding: 12px 16px; background: var(--panel);
    border: 1px solid rgba(244, 197, 96, .4); border-radius: 12px; font-size: 13px; text-align: left; }
  .body { min-width: 0; flex: 1; }
  p { margin: 0; line-height: 1.5; }
  .main b { color: var(--gold); }
  .sub { color: var(--muted); font-size: 12.5px; }
  .num { font-variant-numeric: tabular-nums; font-family: "JetBrains Mono", monospace; }
  summary { cursor: pointer; color: var(--gold); font-size: 12.5px; padding: 6px 0 2px; width: fit-content; }
  table { width: 100%; max-width: 520px; border-collapse: collapse; margin: 6px 0 8px; }
  th, td { padding: 6px 8px 6px 0; border-bottom: 1px solid var(--line); text-align: left; font-size: 13px; }
  th { color: var(--muted); font-weight: 500; font-size: 12px; }
  .right { text-align: right; }
  tr.best td { font-weight: 600; }
  .tag { margin-left: 8px; padding: 1px 7px; border-radius: 999px; border: 1px solid rgba(244, 197, 96, .5); color: var(--gold); font-size: 11px; font-weight: 500; }
  ul { margin: 0 0 4px; padding-left: 18px; color: var(--muted); font-size: 12.5px; line-height: 1.55; max-width: 780px; }
  .short, .in { display: none; }
  /* Phones: one line and the fold; the caveat moves inside it, unless the prices are getting old. */
  @media (max-width: 600px) {
    .tn { gap: 10px; margin: 6px 0 8px; padding: 8px 12px; }
    .long, .sub { display: none; } .short { display: inline; }
    .sub.old, .sub.in { display: block; }
  }
</style>
