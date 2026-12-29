import { describe, it, expect, vi, afterAll } from "vitest";
import { render } from "svelte/server";
import { createRawSnippet } from "svelte";
import Layout from "../src/routes/+layout.svelte";
import { app } from "../src/lib/app.svelte";

// The tab bar is server-rendered here with the page store stubbed (outside a SvelteKit request
// there is no current page; the nav only reads its pathname to highlight the active tab).
vi.mock("$app/state", () => ({ page: { url: new URL("http://localhost/") } }));

const children = createRawSnippet(() => ({ render: () => "<p>page</p>" }));
const savedNow = app.now;

/** The tab labels as wide screens ("long") or phones ("short") show them; CSS hides the other. */
function navLabels(shown: "long" | "short" = "long"): string[] {
  const nav = render(Layout, { props: { children } }).body.match(/<nav[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
  const hidden = new RegExp(`<span class="${shown === "long" ? "short" : "long"}[^>]*>[^<]*</span>`, "g");
  return [...nav.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[1].replace(hidden, "").replace(/<[^>]+>/g, ""));
}

afterAll(() => {
  app.now = savedNow;
});

describe("layout nav", () => {
  it("shows the Bonus Room tab after Mari's Shop while the room runs", () => {
    app.now = Date.parse("2026-10-25T12:00:00Z");
    expect(navLabels()).toEqual([
      "Packs",
      "Mari's Shop",
      "Bonus Room",
      "Ark Pass",
      "Jump-Up Boost",
      "Hell rewards",
      "Hell Key math",
      "Prices",
    ]);
  });

  it("hides the Bonus Room tab once the room has ended", () => {
    app.now = Date.parse("2026-11-19T00:00:00Z");
    expect(navLabels()).toEqual(["Packs", "Mari's Shop", "Ark Pass", "Jump-Up Boost", "Hell rewards", "Hell Key math", "Prices"]);
  });

  it("uses short labels on phones, and never more tabs than two rows of four", () => {
    app.now = Date.parse("2026-10-25T12:00:00Z");
    expect(navLabels("short")).toEqual(["Packs", "Mari's Shop", "Bonus Room", "Ark Pass", "Jump-Up", "Hell rewards", "Hell math", "Prices"]);
  });

  it("renders the Your values bar between the header and the page", () => {
    app.now = Date.parse("2026-10-25T12:00:00Z");
    const body = render(Layout, { props: { children } }).body;
    const header = body.indexOf("</header>");
    const barAt = body.indexOf('<section class="vb');
    expect(barAt).toBeGreaterThan(header);
    expect(barAt).toBeLessThan(body.indexOf("<main"));
    expect(body.slice(barAt)).toContain("Your values");
  });
});
