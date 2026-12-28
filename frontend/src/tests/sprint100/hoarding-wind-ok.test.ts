import { verifyHoardingWindOk } from '../../modules/sprint100/hoarding-wind-ok';

describe('verifyHoardingWindOk', () => {
  it('passes valid hoarding_wind_ok_val inside [1, 365] days_old', () => {
    const res = verifyHoardingWindOk({ subjectId: 'permits-100-a', measured: 183.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 365 and invalid inputs', () => {
    expect(verifyHoardingWindOk({ subjectId: 'permits-100-b', measured: 456.0 }).passed).toBe(false);
    expect(() => verifyHoardingWindOk({ subjectId: '', measured: 183.0 })).toThrow('subjectId');
    expect(() => verifyHoardingWindOk({ subjectId: 'permits-100-c', measured: -3 })).toThrow('hoarding_wind_ok_val');
  });
});
