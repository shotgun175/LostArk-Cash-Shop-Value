import { describe, it, expect, vi, afterEach } from "vitest";
import { keyboardFit, keepAboveKeyboard } from "../src/lib/keyboardFit";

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

// A box in the page itself (the click-to-edit table prices), which the page scrolls clear instead.
describe("keepAboveKeyboard", () => {
  /** A box ending at `bottom` on the reported phone; `keyboard(height)` opens or closes the keyboard. */
  function open(bottom: number, scale = 1) {
    const visible = Object.assign(new EventTarget(), { width: WIDTH / scale, height: HEIGHT / scale, offsetTop: 0, scale });
    const scrollBy = vi.fn((_x: number, y: number) => void (bottom -= y));
    const page = Object.assign(new EventTarget(), { visualViewport: visible, scrollBy });
    vi.stubGlobal("window", page);
    const box = { getBoundingClientRect: () => ({ bottom }) } as unknown as HTMLElement;
    const resize = (to: Partial<typeof visible>) => {
      Object.assign(visible, to);
      visible.dispatchEvent(new Event("resize"));
    };
    /** The user drags the page, so that the box moves down by `by`. */
    const drag = (by: number) => {
      bottom += by;
      page.dispatchEvent(new Event("touchmove"));
    };
    return { scrollBy, resize, drag, stop: keepAboveKeyboard(box), bottom: () => bottom };
  }
  afterEach(() => vi.unstubAllGlobals());

  it("scrolls a covered box to just above the keyboard", () => {
    const t = open(600);
    t.resize({ height: VISIBLE });
    expect(t.scrollBy).toHaveBeenCalledTimes(1);
    expect(t.bottom()).toBe(VISIBLE - 24);
  });

  it("counts from where the browser has panned the page to", () => {
    const t = open(600);
    t.resize({ height: VISIBLE, offsetTop: 100 });
    expect(t.bottom()).toBe(VISIBLE + 100 - 24);
  });

  it("leaves a box alone that is still in view", () => {
    const t = open(300);
    t.resize({ height: VISIBLE });
    t.resize({ height: HEIGHT });
    expect(t.scrollBy).not.toHaveBeenCalled();
  });

  it("does not scroll before a keyboard opens", () => {
    expect(open(HEIGHT + 50).scrollBy).not.toHaveBeenCalled();
  });

  it("does not fight a pinch zoom", () => {
    const t = open(600);
    t.resize({ height: HEIGHT / 2, width: WIDTH / 2, scale: 2 });
    expect(t.scrollBy).not.toHaveBeenCalled();
  });

  it("still clears a keyboard that opens on a zoomed page", () => {
    const pinchedLater = open(600);
    pinchedLater.resize({ height: HEIGHT / 1.1, scale: 1.1 });
    pinchedLater.resize({ height: VISIBLE / 1.1 });
    expect(pinchedLater.bottom()).toBeCloseTo(VISIBLE / 1.1 - 24);
    const zoomedBefore = open(400, 1.5);
    zoomedBefore.resize({ height: VISIBLE / 1.5 });
    expect(zoomedBefore.bottom()).toBeCloseTo(VISIBLE / 1.5 - 24);
  });

  it("never pulls the page back once the user has scrolled away", () => {
    const t = open(600);
    t.resize({ height: VISIBLE });
    t.drag(400);
    t.resize({ height: VISIBLE - 56 }); // Android's address bar coming back, say
    t.resize({ height: HEIGHT });
    expect(t.scrollBy).toHaveBeenCalledTimes(1);
  });

  it("does not scroll when the keyboard closes", () => {
    const t = open(HEIGHT + 50);
    t.resize({ height: HEIGHT + 20 });
    expect(t.scrollBy).not.toHaveBeenCalled();
  });

  it("stops once the box is closed, and copes with no visualViewport", () => {
    const t = open(600);
    t.stop();
    t.resize({ height: VISIBLE });
    expect(t.scrollBy).not.toHaveBeenCalled();
    vi.stubGlobal("window", new EventTarget());
    expect(() => keepAboveKeyboard({} as HTMLElement)()).not.toThrow();
  });
});
