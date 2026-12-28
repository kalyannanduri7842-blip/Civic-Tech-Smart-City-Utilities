import { verifyRainGaugeMmHr } from '../../modules/sprint100/rain-gauge-mm-hr';

describe('verifyRainGaugeMmHr', () => {
  it('passes valid rain_gauge_mm_hr_val inside [0, 40] mm_hr', () => {
    const res = verifyRainGaugeMmHr({ subjectId: 'drainage-100-a', measured: 20.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 40 and invalid inputs', () => {
    expect(verifyRainGaugeMmHr({ subjectId: 'drainage-100-b', measured: 50.0 }).passed).toBe(false);
    expect(() => verifyRainGaugeMmHr({ subjectId: '', measured: 20.0 })).toThrow('subjectId');
    expect(() => verifyRainGaugeMmHr({ subjectId: 'drainage-100-c', measured: -3 })).toThrow('rain_gauge_mm_hr_val');
  });
});
