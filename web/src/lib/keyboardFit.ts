// Keeps the box being typed in above a phone's on-screen keyboard. Phone browsers draw the keyboard
// over the page: the page keeps its size, so `bottom: 0` ends up behind the keyboard, and so does a
// box low on the page. Only window.visualViewport tells how much of the page is still visible.
// keyboardFit places a sheet fixed to the bottom of the screen; keepAboveKeyboard scrolls the page
// for a box in it.

/** The area fixed elements fill: a full-screen backdrop's getBoundingClientRect. */
export type PageArea = Pick<DOMRectReadOnly, "bottom" | "width">;

/** The parts of window.visualViewport the fit reads. */
export type VisibleArea = Pick<VisualViewport, "width" | "height" | "offsetTop">;

/** Where the sheet goes, in CSS px: how far up from the bottom, and the height it has to fit in. */
export interface KeyboardFit {
  lift: number;
  room: number;
}

// Less than this is rounding, not a keyboard (even a hardware keyboard's shortcut bar is taller).
const MIN_COVERED = 30;

/**
 * The place for a bottom sheet while a keyboard covers the page, or null when none does.
 *
 * @param page The area the sheet is fixed to.
 * @param visible The visual viewport.
 */
export function keyboardFit(page: PageArea, visible: VisibleArea): KeyboardFit | null {
  // A pinch zoom shrinks the visible width and height alike, a keyboard only the height. The widths
  // give the pinch because visualViewport.scale may also hold Safari's page zoom.
  const pinch = page.width / visible.width;
  if (page.bottom - visible.height * pinch < MIN_COVERED) return null;
  return { lift: Math.max(0, page.bottom - visible.offsetTop - visible.height), room: visible.height };
}

// The space left between a box and the keyboard.
const GAP = 24;

/**
 * Scrolls the page when a keyboard opening covers `box`, just enough to clear it, until the user
 * drags the page themselves. For a box the page focuses from code: an iPhone scrolls only to a box
 * that was tapped itself. Returns the cleanup.
 */
export function keepAboveKeyboard(box: HTMLElement): () => void {
  const visible = window.visualViewport;
  if (!visible) return () => {};
  let { scale, height } = visible;
  const reveal = (): void => {
    // Not a pinch zoom, which is the user choosing what to look at, and not a keyboard closing.
    const opening = visible.scale === scale && visible.height <= height;
    ({ scale, height } = visible);
    const covered = box.getBoundingClientRect().bottom - (visible.offsetTop + visible.height);
    if (opening && covered > 0) window.scrollBy(0, covered + GAP);
  };
  const stop = (): void => {
    visible.removeEventListener("resize", reveal);
    window.removeEventListener("touchmove", stop);
  };
  visible.addEventListener("resize", reveal);
  window.addEventListener("touchmove", stop, { passive: true });
  return stop;
}
