<script lang="ts">
  import type { Snippet } from "svelte";

  // Explanatory text that wide screens show in full and phones fold behind one tap, so the first
  // thing on a phone page is the page, not its instructions. Phrasing content: goes inside a <p>.
  let { label, children }: { label: string; children: Snippet } = $props();
  let open = $state(false);
</script>

<button class="fold" type="button" aria-expanded={open} onclick={() => (open = !open)}>{label}</button><span class="text" class:open>{@render children()}</span>

<style>
  .fold { display: none; }
  @media (max-width: 600px) {
    .fold { display: inline-flex; align-items: center; gap: 7px; min-height: 32px; padding: 0; background: none; border: 0; color: var(--gold); font: 500 12.5px "Sora", sans-serif; cursor: pointer; }
    .fold::before { content: ""; border: 4px solid transparent; border-left: 6px solid currentColor; border-right: 0; }
    .fold[aria-expanded="true"]::before { transform: rotate(90deg); }
    .text { display: none; }
    .text.open { display: block; }
  }
</style>
