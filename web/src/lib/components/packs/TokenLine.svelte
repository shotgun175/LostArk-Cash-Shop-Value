<script lang="ts">
  import { tokenNote } from "$lib/packs/tokenValues";
  import { tokenView } from "$lib/packs/tokenView.svelte";

  // The small line under an item while Token values are on: "becomes 7,750 tokens". Renders nothing
  // in Gold values, or when the item keeps today's price.
  let { slug, qty }: { slug: string; qty: number } = $props();
  const note = $derived(tokenView.on ? tokenNote([{ slug, qty }]) : null);
</script>

{#if note}<span class="token-line">{note}</span>{/if}

<style>
  .token-line { display: block; color: var(--muted); font-size: 12px; line-height: 1.4; margin-top: 1px; }
</style>
