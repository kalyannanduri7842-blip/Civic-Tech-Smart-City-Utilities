import { verifyAstronomicalClock } from '../../modules/sprint100/astronomical-clock';

describe('verifyAstronomicalClock', () => {
  it('passes valid astronomical_clock_val inside [0, 4] mins_off', () => {
    const res = verifyAstronomicalClock({ subjectId: 'lighting-100-a', measured: 2.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4 and invalid inputs', () => {
    expect(verifyAstronomicalClock({ subjectId: 'lighting-100-b', measured: 8.0 }).passed).toBe(false);
    expect(() => verifyAstronomicalClock({ subjectId: '', measured: 2.0 })).toThrow('subjectId');
    expect(() => verifyAstronomicalClock({ subjectId: 'lighting-100-c', measured: -3 })).toThrow('astronomical_clock_val');
  });
});
