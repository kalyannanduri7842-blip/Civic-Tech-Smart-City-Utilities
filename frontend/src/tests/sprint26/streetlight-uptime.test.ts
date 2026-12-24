import { checkStreetlightUptime } from '../../modules/sprint26/streetlight-uptime';

describe('checkStreetlightUptime', () => {
  it('passes valid streetlight_uptime_val readings within [97, 100] pct', () => {
    const res = checkStreetlightUptime({ targetId: 'lighting-26-a', reading: 98.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkStreetlightUptime({ targetId: 'lighting-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkStreetlightUptime({ targetId: '', reading: 98.5 })).toThrow('targetId');
    expect(() => checkStreetlightUptime({ targetId: 'lighting-26-c', reading: -2 })).toThrow('streetlight_uptime_val');
  });
});
