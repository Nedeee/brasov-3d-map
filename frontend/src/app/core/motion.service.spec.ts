import { TestBed } from '@angular/core/testing';
import { MotionService } from './motion.service';

type Listener = (event: { matches: boolean }) => void;

function stubMatchMedia(initial: boolean) {
  const listeners: Listener[] = [];
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: initial,
      addEventListener: (_: string, fn: Listener) => listeners.push(fn),
    })),
  );
  return (matches: boolean) => listeners.forEach((fn) => fn({ matches }));
}

describe('MotionService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('passes durations through when motion is allowed', () => {
    stubMatchMedia(false);
    const motion = TestBed.inject(MotionService);
    expect(motion.reduced()).toBe(false);
    expect(motion.ms(500)).toBe(500);
  });

  it('zeroes durations when reduced motion is on', () => {
    stubMatchMedia(true);
    expect(TestBed.inject(MotionService).ms(500)).toBe(0);
  });

  it('follows the system setting live, without a reload', () => {
    const change = stubMatchMedia(false);
    const motion = TestBed.inject(MotionService);
    change(true);
    expect(motion.ms(500)).toBe(0);
    change(false);
    expect(motion.ms(500)).toBe(500);
  });
});
