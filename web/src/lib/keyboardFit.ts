// Keeps a sheet that is fixed to the bottom of the screen above a phone's on-screen keyboard.
// Phone browsers draw the keyboard over the page: the page keeps its size, so `bottom: 0` ends up
// behind the keyboard. Only window.visualViewport tells how much of the page is still visible.

/** The parts of window.visualViewport the fit reads (`scale` is the pinch zoom). */
export type VisibleArea = Pick<VisualViewport, "height" | "offsetTop" | "scale">;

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
 * @param pageBottom Bottom edge of the area fixed elements fill, as getBoundingClientRect gives it.
 * @param visible The visual viewport.
 */
export function keyboardFit(pageBottom: number, visible: VisibleArea): KeyboardFit | null {
  // Height times scale undoes a pinch zoom, which shrinks the visible area without a keyboard.
  if (pageBottom - visible.height * visible.scale < MIN_COVERED) return null;
  return { lift: Math.max(0, pageBottom - visible.offsetTop - visible.height), room: visible.height };
}
