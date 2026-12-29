<script lang="ts">
  import { tick } from "svelte";
  import { flip } from "svelte/animate";
  import { prefersReducedMotion } from "svelte/motion";
  import { base } from "$app/paths";
  import { app } from "$lib/app.svelte";
  import { formatGold } from "$lib/format";
  import { displayName } from "$lib/catalog";
  import { hellKeyBreakdown } from "$lib/packs/ev";
  import { KEY_OPTIONS, pickerRows, type PickerRow } from "$lib/packs/floorPicker";
  import { hellPick } from "$lib/packs/hellPick.svelte";
  import { hellSettings } from "$lib/packs/hellSettings.svelte";
  import { layeredPrices } from "$lib/packs/prices.svelte";
  import { tokenView } from "$lib/packs/tokenView.svelte";
  import { COLUMN_VALUATION } from "$lib/packs/data/hellRewards";
  import { TOKEN_COLUMNS } from "$lib/packs/data/tokenConversion";
  import ItemIcon from "../ItemIcon.svelte";

  // "Which chest do I take?": every chest on the floor you reached, most valuable first. What a key
  // is worth on average, before you open it, is the Hell Key math page.
  const prices = $derived(layeredPrices());
  const breakdown = $derived(
    hellKeyBreakdown(hellPick.option.slug, prices, {
      rarity: hellPick.rarity,
      includePheons: hellSettings.includePheons,
      tokens: tokenView.on,
    })!,
  );
  const floor = $derived(breakdown.floors.find((f) => f.range === hellPick.floor) ?? breakdown.floors[0]);
  const rows = $derived(pickerRows(floor, hellPick.wealth));
  const hasBase = $derived(floor.base > 0);
  const ilvls = [...new Set(KEY_OPTIONS.map((o) => o.ilvl))];

  const pct = (p: number): string => {
    const v = (p / breakdown.sump) * 100;
    return v === 0 ? "0%" : v < 0.1 ? "<0.1%" : `${v.toFixed(1)}%`;
  };
  const gold = (n: number): string => formatGold(Math.round(n));

  // Art for the reward columns that are not one catalog item.
  const COLUMN_ICON: Record<string, string> = {
    Karma: "karma-stone",
    "Karma/Quality": "karma-stone",
    Bracelets: "ancient-bracelet-chest",
    "Ability stones": "ability-stone",
    "Elysian ticket": "elysian-attempt-plus-1",
    "Selectable Astrogems": "epic-astrogem-selected",
    "Astrogem chests": "rare-epic-astrogem",
    Cards: "joyful-legendary-epic-card-pack",
    Engravings: "relic-combat-engraving-recipe",
    "Lv. 8 Gems": "lv-8-gem",
    Gold: "gold",
  };
  const iconFor = (r: PickerRow): string => COLUMN_ICON[r.column] ?? r.parts[0]?.slug ?? "gold";
  const unit = (r: PickerRow): string => (r.total === null || r.unit === null ? "—" : formatGold(r.unit));
  // What a chest you can't sell from holds; gems also show their worth at the Your values price.
  const unrankedNote = (r: PickerRow): string => {
    const gem = r.column === "Lv. 8 Gems" ? (prices["lv-8-gem"] ?? 0) : 0;
    return gem > 0 ? `can't be sold; ${gold(r.qty * gem)} at the Lv. 8 gem price` : "can't be sold";
  };
  const hasFlat = $derived(!tokenView.on && rows.some((r) => ["Karma", "Karma/Quality", "Bracelets"].includes(r.column)));
  const hasUnranked = $derived(rows.some((r) => r.unranked));

  /** Re-ranking moves the row, which drops focus from its button: hand it back. */
  async function toggleWealth(e: MouseEvent & { currentTarget: HTMLButtonElement }, column: string): Promise<void> {
    const btn = e.currentTarget;
    hellPick.toggleWealth(column);
    await tick();
    btn.focus({ preventScroll: e.detail > 0 }); // a keyboard press (detail 0) follows the row; a tap stays put
  }
</script>

<div class="hr">
  <h2>Hell rewards</h2>
  <p class="lead">Pick the floor you reached and take the chest nearest the top. For what a key is worth before you open it, see <a href="{base}/hell-key">Hell Key math</a>.</p>

  <div class="controls">
    <label class="key">
      <span>Key</span>
      <select value={hellPick.option.slug} onchange={(e) => hellPick.setKey(e.currentTarget.value)}>
        {#each ilvls as v (v)}
          <optgroup label="Item level {v}">
            {#each KEY_OPTIONS.filter((o) => o.ilvl === v) as o (o.slug)}<option value={o.slug}>{o.label}</option>{/each}
          </optgroup>
        {/each}
      </select>
    </label>
    <label>
      <span>Rarity</span>
      <select value={hellPick.rarity} onchange={(e) => hellPick.setRarity(e.currentTarget.value)}>
        {#each hellPick.option.rarities as r (r)}<option value={r}>{r}</option>{/each}
      </select>
    </label>
    <label>
      <span>Floor reached</span>
      <select value={floor.range} onchange={(e) => hellPick.setFloor(e.currentTarget.value)}>
        {#each breakdown.floors as f (f.range)}<option value={f.range}>{f.range} ({pct(f.p)})</option>{/each}
      </select>
    </label>
  </div>

  {#if app.status === "loading"}
    <p class="state">Loading prices…</p>
  {:else if app.status === "error"}
    <p class="state bad">Failed to load prices.</p>
  {:else if !app.snapshot || Object.keys(app.snapshot.prices).length === 0}
    <p class="state">No prices yet. The feed may be refreshing.</p>
  {:else}
    <section class="card" aria-label="Chests on floor {floor.range}">
      {#if hasBase}
        <details class="base">
          <summary>Guaranteed with every chest: <b class="num">{gold(floor.base)}</b><img class="ic" src="{base}/icons/gold.png" alt="gold" /></summary>
          <ul>
            {#each floor.baseLines as l (l.column)}
              <li>
                <ItemIcon slug={l.slug ?? "gold"} size={24} />
                <span><b class="num">{l.qty.toLocaleString("en-US")}</b> {l.slug ? displayName(l.slug) : l.column}</span>
                <span class="num amt">{l.unknown ? "not counted" : gold(l.gold)}</span>
              </li>
            {/each}
          </ul>
          {#if floor.baseLines.some((l) => l.unknown)}<p class="fine">Loose shards are left out: {TOKEN_COLUMNS["Base shards"].note}.</p>{/if}
        </details>
        <p class="fine">Got the Wealth +1 altar? Turn it on for the chest it landed on. It multiplies that chest's guaranteed rewards by 10, nothing else.</p>
      {/if}

      <table>
        <thead>
          <tr>
            <th>Chest</th>
            <th class="right wide">Count</th>
            <th class="right wide">Each</th>
            <th class="right wide">Chest value</th>
            {#if hasBase}<th class="right wide">+ Guaranteed</th><th class="mid">Wealth +1</th>{/if}
            <th class="right">Total</th>
          </tr>
        </thead>
        <tbody>
          {#each rows as r (r.column)}
            <tr class:best={r.best} class:zero={r.total !== null && r.gold === 0 && !r.wealth && !r.best} class:unknown={r.unknown} animate:flip={{ duration: prefersReducedMotion.current ? 0 : 250 }}>
              <td>
                <span class="chest">
                  <ItemIcon slug={iconFor(r)} size={32} />
                  <span class="what">
                    <span class="name">{r.column}{#if r.best}<span class="tag top">best</span>{:else if r.close}<span class="tag">close</span>{/if}</span>
                    {#if r.unranked}<span class="sub">{unrankedNote(r)}</span>{:else if r.note}<span class="sub">{r.note}</span>{/if}
                    <!-- Phones: the middle columns fold into this line, so nothing scrolls sideways. -->
                    <span class="sub phone num">{#if r.total === null}×{r.qty.toLocaleString("en-US")}{:else}{r.unit === null ? gold(r.gold) : `${r.qty.toLocaleString("en-US")} × ${unit(r)}`}{#if hasBase}<span class:up={r.wealth}>{" + "}{gold(r.base)}</span>{/if}{/if}</span>
                  </span>
                </span>
              </td>
              <td class="right num wide">{r.qty.toLocaleString("en-US")}</td>
              <td class="right num wide">{unit(r)}</td>
              <td class="right num wide">{r.total === null ? "—" : gold(r.gold)}</td>
              {#if hasBase}
                <td class="right num wide" class:up={r.wealth}>{gold(r.base)}{#if r.wealth}<span class="x">×10</span>{/if}</td>
                <td class="mid">
                  {#if !r.unknown}
                    <button type="button" class="wealth" class:on={r.wealth} aria-pressed={r.wealth}
                      aria-label="Wealth +1 for {r.column}: multiply its guaranteed rewards by 10"
                      onclick={(e) => toggleWealth(e, r.column)}>{r.wealth ? "✓ On" : "+ Add"}</button>
                  {/if}
                </td>
              {/if}
              <td class="right num total">{#if r.total === null}<span class="unk">{r.unranked ? "Not ranked" : "Unknown"}</span>{:else}{gold(r.total)}{/if}</td>
            </tr>
          {:else}
            <tr><td colspan="7">No chests on this floor.</td></tr>
          {/each}
        </tbody>
      </table>
    </section>
    <p class="fine foot">
      You are offered 3 of these chests, sometimes 4. "Close" means within 5% of the best one, so a price move could swap them.
      The percentage beside a floor is how often a key of that rarity ends there.
      {#if !tokenView.on}Free taps follow the tap price on <a href="{base}/hell-key">Hell Key math</a>.{/if}
      {#if hasFlat}Karma counts as {COLUMN_VALUATION.Karma.flat} gold each and bracelets as {COLUMN_VALUATION.Bracelets.flat}: fixed estimates, not market prices.{/if}
    </p>
    {#if hasUnranked}<p class="fine foot">Gems, engravings and cards here can't be sold, so they are not ranked by gold. If you need them, they can be worth more to you than the top chest.</p>{/if}
  {/if}
</div>

<style>
  .hr {
    --panel: #161b22; --panel-2: #1f242c; --border: #30363d; --text: #e6edf3; --muted: #9aa4b2;
    --accent: #ffd166; --bad: #ef6f6c; --wealth: #d99ad0;
    max-width: 980px; margin: 0 auto; color: var(--text); font-family: "Sora", system-ui, sans-serif;
  }
  h2 { font-size: 20px; margin: 8px 0 6px; }
  .lead { color: var(--muted); font-size: 13.5px; line-height: 1.55; margin: 0 0 14px; }
  .hr :is(.lead, .foot) a { color: var(--accent); }
  .controls { display: grid; grid-template-columns: 1.5fr 1fr 1.2fr; gap: 12px; margin: 0 0 14px; }
  .controls label { display: grid; gap: 5px; min-width: 0; color: var(--muted); font-size: 12.5px; }
  .controls select { width: 100%; min-width: 0; min-height: 42px; background: var(--panel-2); color: var(--text);
    border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; font: 500 14px "Sora", system-ui, sans-serif; cursor: pointer; }
  .controls select:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  .card { background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px 6px; }
  .num { font-variant-numeric: tabular-nums; font-family: "JetBrains Mono", monospace; }
  .ic { width: 14px; height: 14px; vertical-align: -2px; margin-left: 3px; }
  .fine { color: var(--muted); font-size: 12.5px; line-height: 1.5; margin: 6px 0 10px; }
  .foot { margin: 10px 2px 0; }
  .state { color: var(--muted); }
  .state.bad { color: var(--bad); }

  .base summary { cursor: pointer; font-size: 13.5px; padding: 6px 0; }
  .base ul { list-style: none; margin: 4px 0 10px; padding: 0; display: grid; gap: 6px; max-width: 460px; }
  .base li { display: flex; align-items: center; gap: 8px; font-size: 13px; }
  .base .amt { margin-left: auto; color: var(--muted); }

  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 9px 10px; text-align: left; border-bottom: 1px solid var(--border); font-size: 14px; }
  tbody tr:last-child td { border-bottom: 0; }
  th { color: var(--muted); font-weight: 600; font-size: 12.5px; white-space: nowrap; }
  .right { text-align: right; }
  .mid { text-align: center; }
  .chest { display: flex; align-items: center; gap: 10px; }
  .what { display: grid; min-width: 0; }
  .name { font-weight: 600; }
  .sub { color: var(--muted); font-size: 12px; line-height: 1.4; }
  .sub.phone { display: none; }
  .total { font-weight: 700; color: var(--accent); }
  .unk { color: var(--muted); font: italic 400 13px "Sora", system-ui, sans-serif; }
  .up { color: var(--wealth); }
  .x { margin-left: 5px; font-size: 11px; }
  .tag { margin-left: 8px; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--border); background: var(--panel-2);
    color: var(--muted); font-size: 11px; font-weight: 500; vertical-align: 1px; }
  .tag.top { color: var(--accent); border-color: rgba(255, 209, 102, .5); }
  tr.best td { background: rgba(255, 209, 102, .07); }
  tr.best td:first-child { box-shadow: inset 3px 0 0 var(--accent); }
  tr.zero .chest, tr.unknown .chest { opacity: .6; }
  tr.zero .total { color: var(--muted); }
  .wealth { min-width: 66px; min-height: 34px; padding: 4px 10px; border-radius: 8px; cursor: pointer; white-space: nowrap;
    background: var(--panel-2); border: 1px solid var(--border); color: var(--text); font: 600 12.5px "Sora", system-ui, sans-serif; }
  .wealth:hover { border-color: var(--wealth); }
  .wealth.on { background: rgba(217, 154, 208, .16); border-color: var(--wealth); color: var(--wealth); }
  .wealth:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }

  @media (max-width: 720px) {
    .controls { grid-template-columns: 1fr 1fr; }
    .controls .key { grid-column: 1 / -1; }
    .controls select { font-size: 16px; } /* below 16 px iOS zooms the page when a control opens */
    .card { padding: 10px 10px 2px; }
    .wide { display: none; }
    .sub.phone { display: block; }
    th, td { padding: 9px 5px; }
    .chest { gap: 8px; }
    .wealth { min-height: 44px; min-width: 60px; padding: 4px 6px; }
  }
  @media (max-width: 350px) {
    .card { padding: 10px 6px 2px; }
    th, td { padding: 9px 3px; }
    .chest { gap: 6px; }
    .total { font-size: 13px; }
  }
</style>
