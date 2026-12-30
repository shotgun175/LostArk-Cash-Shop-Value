import { describe, it, expect } from "vitest";
import { keyboardFit } from "../src/lib/keyboardFit";

// The phone in the 2026-12-29 report: a 714 px page area with 408 px left above the keyboard.
const PAGE = 714;
const VISIBLE = 408;

describe("keyboardFit", () => {
  it("raises the sheet to the top of the keyboard and caps it to what is visible", () => {
    expect(keyboardFit(PAGE, { height: VISIBLE, offsetTop: 0, scale: 1 })).toEqual({ lift: PAGE - VISIBLE, room: VISIBLE });
  });

  it("follows the visible area when the browser pans it down the page", () => {
    expect(keyboardFit(PAGE, { height: VISIBLE, offsetTop: 120, scale: 1 })).toEqual({ lift: PAGE - VISIBLE - 120, room: VISIBLE });
  });

  it("never goes below the bottom of the page area", () => {
    expect(keyboardFit(PAGE, { height: VISIBLE, offsetTop: PAGE, scale: 1 })?.lift).toBe(0);
  });

  it("leaves the sheet alone with no keyboard, whatever the pan", () => {
    expect(keyboardFit(PAGE, { height: PAGE, offsetTop: 0, scale: 1 })).toBeNull();
    // iOS can leave a pan behind after the keyboard closes.
    expect(keyboardFit(PAGE, { height: PAGE, offsetTop: 24, scale: 1 })).toBeNull();
    // A browser that shrinks the page for the keyboard has already moved the sheet.
    expect(keyboardFit(VISIBLE, { height: VISIBLE, offsetTop: 0, scale: 1 })).toBeNull();
  });

  it("takes a hardware keyboard's shortcut bar for a keyboard, but not a few stray pixels", () => {
    expect(keyboardFit(PAGE, { height: PAGE - 29, offsetTop: 0, scale: 1 })).toBeNull();
    expect(keyboardFit(PAGE, { height: PAGE - 44, offsetTop: 0, scale: 1 })?.lift).toBe(44);
  });

  it("does not take a pinch zoom for a keyboard", () => {
    expect(keyboardFit(PAGE, { height: PAGE / 2, offsetTop: 100, scale: 2 })).toBeNull();
  });

  it("still clears the keyboard while zoomed in", () => {
    // Zoomed 1.25x, 408 screen px show 326.4 px of the page.
    const fit = keyboardFit(PAGE, { height: VISIBLE / 1.25, offsetTop: 50, scale: 1.25 });
    expect(fit?.lift).toBeCloseTo(PAGE - 50 - VISIBLE / 1.25);
    expect(fit?.room).toBeCloseTo(VISIBLE / 1.25);
  });
});
