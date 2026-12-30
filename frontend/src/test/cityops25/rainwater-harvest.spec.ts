import { describe, expect, it } from 'vitest';
import { estimateRainwaterCapture } from '../../services/cityops25/rainwater-harvest';

describe('estimateRainwaterCapture', () => {
  it('computes net captured rainwater and storm overflow cleanly', () => {
    expect(estimateRainwaterCapture(100, 50, 0.85, 3000)).toEqual({
      potentialLiters: 4250,
      capturedLiters: 3000,
      overflowLiters: 1250,
    });
  });
});
