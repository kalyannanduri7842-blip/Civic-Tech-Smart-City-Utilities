import { verifyPoleTiltAccel } from '../../modules/sprint100/pole-tilt-accel';

describe('verifyPoleTiltAccel', () => {
  it('passes valid pole_tilt_accel_val inside [0, 8] degrees', () => {
    const res = verifyPoleTiltAccel({ subjectId: 'lighting-100-a', measured: 4.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 8 and invalid inputs', () => {
    expect(verifyPoleTiltAccel({ subjectId: 'lighting-100-b', measured: 12.0 }).passed).toBe(false);
    expect(() => verifyPoleTiltAccel({ subjectId: '', measured: 4.0 })).toThrow('subjectId');
    expect(() => verifyPoleTiltAccel({ subjectId: 'lighting-100-c', measured: -3 })).toThrow('pole_tilt_accel_val');
  });
});
