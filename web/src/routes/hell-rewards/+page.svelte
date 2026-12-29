<script lang="ts">
  import { tick } from "svelte";
  import { afterNavigate, replaceState } from "$app/navigation";
  import { page } from "$app/state";
  import HellRewards from "$lib/components/packs/HellRewards.svelte";
  import { readFloorLink } from "$lib/packs/floorPicker";
  import { hellPick } from "$lib/packs/hellPick.svelte";

  // A floor link from Hell Key math names its key, rarity and floor in the address, so it also
  // works in a new tab. Once applied it is taken out, or a reload would undo your later picks.
  afterNavigate(async () => {
    if (!page.url.searchParams.has("key")) return;
    const pick = readFloorLink(page.url.searchParams);
    if (pick) hellPick.show(pick.slug, pick.rarity, pick.floor);
    await tick(); // on a first load the router only accepts replaceState once this callback returns
    replaceState(page.url.pathname, {});
  });
</script>

<HellRewards />
