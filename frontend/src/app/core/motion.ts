/** Motion tokens in milliseconds. Mirror of docs/design/motion.md and the CSS `--dur-*` custom properties. */
export const DURATION = {
  instant: 100,
  fast: 160,
  base: 240,
  slow: 400,
  cameraStep: 300,
  cameraTilt: 600,
  cameraMin: 500,
  cameraMax: 1000,
  /** One-off opening glide when the map first appears (not a user-triggered move). */
  cameraIntro: 1600,
  /** Delay between pins entering, so they arrive as a wave instead of all at once. */
  pinStagger: 28,
} as const;

/** Share of the camera travel after which the popup starts to enter. */
export const POPUP_START_SHARE = 0.7;

/** Camera travel time grows with the on-screen distance and never exceeds one second. */
export function cameraTravelMs(distancePx: number): number {
  const raw = 400 + 0.5 * Math.max(0, distancePx);
  return Math.round(Math.min(DURATION.cameraMax, Math.max(DURATION.cameraMin, raw)));
}
