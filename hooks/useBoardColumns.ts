"use client";

import { useSyncExternalStore } from "react";

/**
 * How many columns the desktop board has room for.
 *
 * - 4: projects, the open project, and a panel column on each side (1280px and wider)
 * - 3: the left panel column tucks into a drawer (1000 to 1279px)
 * - 2: projects and the open project; the due lists become buttons (under 1000px)
 *
 * The three side columns are 300px each, so below 1280px the open project
 * would be squeezed under 380px. That is most iPads, and small laptop windows.
 */
export type BoardColumns = 2 | 3 | 4;

export const FOUR_COLUMNS_FROM = 1280;
export const THREE_COLUMNS_FROM = 1000;

function read(): BoardColumns {
  const width = window.innerWidth;
  if (width >= FOUR_COLUMNS_FROM) return 4;
  if (width >= THREE_COLUMNS_FROM) return 3;
  return 2;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export function useBoardColumns(): BoardColumns {
  return useSyncExternalStore(subscribe, read, () => 4);
}
