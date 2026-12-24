import { checkBrtHeadwayDrift } from '../../modules/sprint26/brt-headway-drift';

describe('checkBrtHeadwayDrift', () => {
  it('passes valid brt_headway_drift_val readings within [0, 4] mins_dev', () => {
    const res = checkBrtHeadwayDrift({ targetId: 'transit-26-a', reading: 2.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 4 and validates bounds', () => {
    expect(checkBrtHeadwayDrift({ targetId: 'transit-26-b', reading: 8.0 }).passed).toBe(false);
    expect(() => checkBrtHeadwayDrift({ targetId: '', reading: 2.0 })).toThrow('targetId');
    expect(() => checkBrtHeadwayDrift({ targetId: 'transit-26-c', reading: -2 })).toThrow('brt_headway_drift_val');
  });
});
