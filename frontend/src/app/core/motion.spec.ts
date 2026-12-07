import { DURATION, POPUP_START_SHARE, cameraTravelMs } from './motion';

describe('camera travel duration', () => {
  it('never goes below the minimum or above one second', () => {
    expect(cameraTravelMs(0)).toBe(DURATION.cameraMin);
    expect(cameraTravelMs(100)).toBe(DURATION.cameraMin);
    expect(cameraTravelMs(5000)).toBe(DURATION.cameraMax);
  });

  it('grows with distance between the limits', () => {
    expect(cameraTravelMs(400)).toBe(600);
    expect(cameraTravelMs(800)).toBe(800);
    expect(cameraTravelMs(400)).toBeLessThan(cameraTravelMs(800));
  });

  it('starts the popup before the camera stops', () => {
    expect(POPUP_START_SHARE).toBeLessThan(1);
    expect(POPUP_START_SHARE).toBeGreaterThan(0.5);
  });
});
