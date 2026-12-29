<script lang="ts">
  import { tokenView, type ValueChoice } from "$lib/packs/tokenView.svelte";
  const views: { id: ValueChoice; label: string; short: string; title: string }[] = [
    { id: "gold", label: "Gold values", short: "Gold", title: "Today's market prices" },
    { id: "token", label: "Token values", short: "Tokens", title: "What it could be worth after Part 2, at Korea's rates" },
  ];
</script>

<div class="toggle" role="group" aria-label="Value everything in">
  {#each views as v (v.id)}
    <button
      class:active={tokenView.choice === v.id}
      title={v.title}
      onclick={() => tokenView.set(v.id)}
      aria-pressed={tokenView.choice === v.id}><span class="long">{v.label}</span><span class="short">{v.short}</span></button>
  {/each}
</div>

<style>
  /* Same look as RegionToggle, which sits beside it. */
  .toggle { display: inline-flex; gap: 2px; background: var(--panel); border: 1px solid var(--line); border-radius: 9px; padding: 2px; }
  button { background: none; border: 0; color: var(--muted); font: 500 12.5px "Sora", sans-serif; padding: 5px 12px; border-radius: 7px; cursor: pointer; white-space: nowrap; }
  button:hover { color: var(--txt); }
  button.active { color: var(--bg); background: linear-gradient(180deg, var(--gold), var(--gold-2)); font-weight: 600; }
  .short { display: none; }
  /* Phones: quieter, so the current tab is the only gold block in the header. */
  @media (max-width: 600px) {
    .toggle { background: none; }
    .long { display: none; } .short { display: inline; }
    button { min-height: 30px; }
    button.active { color: var(--txt); background: rgba(255, 255, 255, .11); }
  }
</style>
