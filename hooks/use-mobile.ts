/**
 * @fileoverview Responsive viewport detection hook with testable breakpoint helper.
 */

import * as React from 'react';

export const MOBILE_BREAKPOINT_PX = 768;

/**
 * Pure helper evaluating whether a given viewport width is below the mobile breakpoint.
 *
 * @param widthPx - Viewport width in pixels.
 * @returns True if widthPx is strictly less than MOBILE_BREAKPOINT_PX.
 */
export function isMobileViewportWidth(widthPx: number): boolean {
  if (!Number.isFinite(widthPx) || widthPx < 0) {
    return false;
  }
  return widthPx < MOBILE_BREAKPOINT_PX;
}

/**
 * React hook that subscribes to viewport media query changes and returns whether
 * the current browser viewport is mobile-sized (< 768px). Cleans up listener on unmount.
 *
 * @returns Boolean indicating whether the viewport is mobile.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX - 1}px)`);
    const onChange = () => {
      setIsMobile(isMobileViewportWidth(window.innerWidth));
    };
    mql.addEventListener('change', onChange);
    queueMicrotask(onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return Boolean(isMobile);
}
