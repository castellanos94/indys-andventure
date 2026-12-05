export function isMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  const hasTouch =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
  return hasTouch || window.innerWidth <= 900 || window.innerHeight <= 540;
}

export function isCompactWidth(width: number): boolean {
  return width < 540;
}

export function getHudHeight(width: number): number {
  return isCompactWidth(width) ? 58 : 42;
}
