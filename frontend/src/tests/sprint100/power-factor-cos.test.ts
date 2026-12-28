import { verifyPowerFactorCos } from '../../modules/sprint100/power-factor-cos';

describe('verifyPowerFactorCos', () => {
  it('passes valid power_factor_cos_val inside [95, 100] pf_x100', () => {
    const res = verifyPowerFactorCos({ subjectId: 'power-100-a', measured: 97.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyPowerFactorCos({ subjectId: 'power-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyPowerFactorCos({ subjectId: '', measured: 97.5 })).toThrow('subjectId');
    expect(() => verifyPowerFactorCos({ subjectId: 'power-100-c', measured: -3 })).toThrow('power_factor_cos_val');
  });
});
