/** Same-origin API path. In development `proxy.conf.json` forwards it to Django on :8000. */
export const API_BASE = '/api';

/** Overview of Brașov: top-down, centred on the old town. */
export const INITIAL_VIEW = {
  center: [25.5887, 45.6427] as [number, number],
  zoom: 13,
  pitch: 0,
  bearing: 0,
};

export const CAMERA_LIMITS = {
  minZoom: 10.8,
  maxZoom: 18.5,
  maxPitch: 75,
  /** [west, south] and [east, north]. */
  maxBounds: [
    [25.28, 45.5],
    [25.95, 45.8],
  ] as [[number, number], [number, number]],
};

export const TILT_PITCH = 60;
export const TERRAIN_EXAGGERATION = 1.3;
/** Zoom at which a selected place is framed (never zoom out on select). */
export const SELECT_ZOOM = 16.2;

/** The opening glide starts a little closer and tilted, then settles into the top-down overview. */
export const INTRO_VIEW = { zoom: 12.4, pitch: 48, bearing: -14 };
