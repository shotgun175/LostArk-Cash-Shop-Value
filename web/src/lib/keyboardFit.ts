// Keeps a sheet that is fixed to the bottom of the screen above a phone's on-screen keyboard.
// Phone browsers draw the keyboard over the page: the page keeps its size, so `bottom: 0` ends up
// behind the keyboard. Only window.visualViewport tells how much of the page is still visible.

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
