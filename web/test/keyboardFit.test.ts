import { describe, it, expect } from "vitest";
import { keyboardFit } from "../src/lib/keyboardFit";

// The phone in the 2026-12-29 report: a 402 x 714 px page area with 408 px left above the keyboard.
const WIDTH = 402;
const HEIGHT = 714;
const VISIBLE = 408;
const PAGE = { bottom: HEIGHT, width: WIDTH };

describe("keyboardFit", () => {
  it("raises the sheet to the top of the keyboard and caps it to what is visible", () => {
    expect(keyboardFit(PAGE, { width: WIDTH, height: VISIBLE, offsetTop: 0 })).toEqual({ lift: HEIGHT - VISIBLE, room: VISIBLE });
  });

  it("follows the visible area when the browser pans it down the page", () => {
    expect(keyboardFit(PAGE, { width: WIDTH, height: VISIBLE, offsetTop: 120 })).toEqual({ lift: HEIGHT - VISIBLE - 120, room: VISIBLE });
  });

  it("never goes below the bottom of the page area", () => {
    expect(keyboardFit(PAGE, { width: WIDTH, height: VISIBLE, offsetTop: HEIGHT })?.lift).toBe(0);
  });

  it("leaves the sheet alone with no keyboard, whatever the pan", () => {
    expect(keyboardFit(PAGE, { width: WIDTH, height: HEIGHT, offsetTop: 0 })).toBeNull();
    // iOS can leave a pan behind after the keyboard closes.
    expect(keyboardFit(PAGE, { width: WIDTH, height: HEIGHT, offsetTop: 24 })).toBeNull();
    // A browser that shrinks the page for the keyboard has already moved the sheet.
    expect(keyboardFit({ bottom: VISIBLE, width: WIDTH }, { width: WIDTH, height: VISIBLE, offsetTop: 0 })).toBeNull();
  });

  it("takes a hardware keyboard's shortcut bar for a keyboard, but not a few stray pixels", () => {
    expect(keyboardFit(PAGE, { width: WIDTH, height: HEIGHT - 29, offsetTop: 0 })).toBeNull();
    expect(keyboardFit(PAGE, { width: WIDTH, height: HEIGHT - 44, offsetTop: 0 })?.lift).toBe(44);
  });

  it("does not take a pinch zoom for a keyboard", () => {
    expect(keyboardFit(PAGE, { width: WIDTH / 2, height: HEIGHT / 2, offsetTop: 100 })).toBeNull();
  });

  it("still clears the keyboard while pinched in", () => {
    // Pinched 1.25x, 408 screen px show 326.4 px of the page.
    const fit = keyboardFit(PAGE, { width: WIDTH / 1.25, height: VISIBLE / 1.25, offsetTop: 50 });
    expect(fit?.lift).toBeCloseTo(HEIGHT - 50 - VISIBLE / 1.25);
    expect(fit?.room).toBeCloseTo(VISIBLE / 1.25);
  });

  it("clears the keyboard at any browser page zoom, which shrinks the page area itself", () => {
    // Safari may report a page zoom in visualViewport.scale, so the fit must not read it.
    for (const zoom of [0.85, 1.5, 1.75, 2, 3]) {
      const page = { bottom: HEIGHT / zoom, width: WIDTH / zoom };
      const visible = { width: WIDTH / zoom, height: VISIBLE / zoom, offsetTop: 0, scale: zoom };
      expect(keyboardFit(page, visible)?.lift, `${zoom}`).toBeCloseTo((HEIGHT - VISIBLE) / zoom);
      expect(keyboardFit(page, { ...visible, height: HEIGHT / zoom }), `${zoom}, no keyboard`).toBeNull();
    }
  });
});
