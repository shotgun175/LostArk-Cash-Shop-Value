<script lang="ts">
  import "../app.css";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { base } from "$app/paths";
  import { app } from "$lib/app.svelte";
  import { BONUS_ROOM } from "$lib/packs/data/bonusRoom";
  import { bonusRoomActive } from "$lib/packs/bonusRoom";
  import RegionToggle from "$lib/components/RegionToggle.svelte";
  import ViewToggle from "$lib/components/ViewToggle.svelte";
  import TokenNote from "$lib/components/TokenNote.svelte";
  import FreshnessBanner from "$lib/components/FreshnessBanner.svelte";
  import HubBadge from "$lib/components/HubBadge.svelte";
  import ValuesBar from "$lib/components/ValuesBar.svelte";
  import { valuesBar } from "$lib/valuesBarState.svelte";
  import { tokenView } from "$lib/packs/tokenView.svelte";

  let { children } = $props();

  // Each tab is now a real route (deep-linkable, browser back/forward works, per-route code split).
  // This layout persists across navigations, so the region toggle, freshness banner, and the 60s
  // poll below survive tab switches without re-fetching. Tab order mirrors TJW (Packs is home, then
  // Mari's Shop and the Bonus Room); our own Prices tab stays at the far right. The Bonus Room tab
  // shows only while a room is running: it reads the ticking app.now, so it disappears at the
  // room's end with no release (data/bonusRoom.ts; BONUS_ROOM = null hides it entirely).
  const tabs = $derived([
    { label: "Packs", href: `${base}/` },
    { label: "Mari's Shop", href: `${base}/maris` },
    ...(bonusRoomActive(BONUS_ROOM, app.now) ? [{ label: "Bonus Room", href: `${base}/bonus-room` }] : []),
    { label: "Ark Pass", href: `${base}/ark-pass` },
    { label: "Jump-Up Boost", href: `${base}/jump-up` },
    { label: "Hell rewards", href: `${base}/hell-rewards` },
    { label: "Hell Key math", href: `${base}/hell-key` },
    { label: "Prices", href: `${base}/prices` },
  ]);

  // Active tab = the nav link whose path matches the current URL. Trailing slashes are normalized so
  // the home link matches "/" (and the base-path root). The /pack/<slug> drill-down matches no tab,
  // so nothing highlights there, same as the old tabbed behavior.
  const stripSlash = (p: string): string => (p.length > 1 ? p.replace(/\/$/, "") : p);
  const currentPath = $derived(stripSlash(page.url.pathname));
  const isActive = (href: string): boolean => stripSlash(href) === currentPath;
  // The "Your values" bar reads the route path without the base path ("/", "/maris", "/pack/x").
  const barPath = $derived(base && currentPath.startsWith(base) ? currentPath.slice(base.length) || "/" : currentPath);
  // A value's popover closes on a route or region change (valuesBarState.svelte.ts).
  $effect(() => valuesBar.sync(barPath, app.region));

  // Prices lists raw market prices, so the Gold / Token values switch has nothing to do there.
  const valued = $derived(barPath !== "/prices");
  // Korea's prices load only once Token values are picked; the ticking clock retries and refreshes.
  $effect(() => {
    if (tokenView.choice === "token") void tokenView.refreshKorea(app.now);
  });

  onMount(() => {
    app.load();
    // Poll in step with the worker's 60s cron so prices + the "prices as of" time stay current
    // on a page left open, without a manual reload. Hidden tabs skip the tick (a backgrounded tab
    // would otherwise poll forever against the Workers free-tier request cap); returning to the
    // tab refreshes immediately so it never feels stale.
    // The clock ticks unconditionally so staleness cues advance even if every fetch fails.
    const id = setInterval(() => {
      app.now = Date.now();
      if (!document.hidden) app.refresh();
    }, 60_000);
    const onVisibility = () => {
      app.now = Date.now();
      if (!document.hidden) app.refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  });
</script>

<div class="wrap">
  <header>
    <div class="region-tr"><RegionToggle />{#if valued}<ViewToggle />{/if}</div>
    <h1>Lost Ark Cash Shop Value</h1>
    <p class="sub">Live NA/EU market prices for Lost Ark cash-shop mats.</p>
    <nav>
      {#each tabs as t (t.href)}
        <a href={t.href} class:active={isActive(t.href)} aria-current={isActive(t.href) ? "page" : undefined}>{t.label}</a>
      {/each}
    </nav>
    <FreshnessBanner />
  </header>

  <ValuesBar path={barPath} />
  {#if valued}<TokenNote />{/if}

  <main>{@render children()}</main>

  <footer class="hub-footer">
    <HubBadge />
  </footer>
</div>

<style>
  header{position:relative; text-align:center; padding:34px 0 12px}
  .region-tr{position:absolute; top:18px; right:0; display:flex; flex-direction:column; align-items:flex-end; gap:8px}
  h1{font-family:"Cinzel",serif; font-weight:700; letter-spacing:.5px; margin:0; font-size:34px;
    background:linear-gradient(92deg,var(--gold),#fff2cf 38%,var(--purple)); -webkit-background-clip:text; background-clip:text; color:transparent;}
  .sub{color:var(--muted); margin:6px 0 0; font-size:13.5px}
  nav{display:flex; gap:4px; justify-content:center; margin:18px 0 6px; flex-wrap:wrap}
  nav a{color:var(--muted); padding:8px 16px; border-radius:8px; font:500 13.5px "Sora",sans-serif; cursor:pointer; text-decoration:none}
  nav a:hover{color:var(--txt); background:var(--panel)}
  nav a.active{color:var(--bg); background:linear-gradient(180deg,var(--gold),var(--gold-2)); font-weight:600}
  /* Narrower than this, the two switches would run into the title. */
  @media (max-width:960px){ .region-tr{position:static; flex-flow:row wrap; justify-content:center; margin-bottom:14px} }
  .hub-footer{ display:flex; justify-content:center; margin-top:40px; padding-top:24px; border-top:1px solid var(--line); }
</style>
