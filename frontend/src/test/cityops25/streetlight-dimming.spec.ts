import { describe, expect, it } from 'vitest';
import { computeStreetlightLuminancePct } from '../../services/cityops25/streetlight-dimming';

describe('computeStreetlightLuminancePct', () => {
  it('dims idle lamps to 60% overnight and boosts to 100% on motion', () => {
    expect(computeStreetlightLuminancePct(12, true)).toBe(0);
    expect(computeStreetlightLuminancePct(2, false)).toBe(60);
    expect(computeStreetlightLuminancePct(2, true)).toBe(100);
  });
});
