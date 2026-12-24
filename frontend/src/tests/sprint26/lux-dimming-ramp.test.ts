import { checkLuxDimmingRamp } from '../../modules/sprint26/lux-dimming-ramp';

describe('checkLuxDimmingRamp', () => {
  it('passes valid lux_dimming_ramp_val readings within [20, 100] pct_lux', () => {
    const res = checkLuxDimmingRamp({ targetId: 'lighting-26-a', reading: 60.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkLuxDimmingRamp({ targetId: 'lighting-26-b', reading: 120.0 }).passed).toBe(false);
    expect(() => checkLuxDimmingRamp({ targetId: '', reading: 60.0 })).toThrow('targetId');
    expect(() => checkLuxDimmingRamp({ targetId: 'lighting-26-c', reading: -2 })).toThrow('lux_dimming_ramp_val');
  });
});
