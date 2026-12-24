import { checkBinUltrasonicFill } from '../../modules/sprint26/bin-ultrasonic-fill';

describe('checkBinUltrasonicFill', () => {
  it('passes valid bin_ultrasonic_fill_val readings within [75, 95] pct_fill', () => {
    const res = checkBinUltrasonicFill({ targetId: 'waste-26-a', reading: 85.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 95 and validates bounds', () => {
    expect(checkBinUltrasonicFill({ targetId: 'waste-26-b', reading: 100.0 }).passed).toBe(false);
    expect(() => checkBinUltrasonicFill({ targetId: '', reading: 85.0 })).toThrow('targetId');
    expect(() => checkBinUltrasonicFill({ targetId: 'waste-26-c', reading: -2 })).toThrow('bin_ultrasonic_fill_val');
  });
});
