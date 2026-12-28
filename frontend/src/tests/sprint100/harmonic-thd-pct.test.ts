import { verifyHarmonicThdPct } from '../../modules/sprint100/harmonic-thd-pct';

describe('verifyHarmonicThdPct', () => {
  it('passes valid harmonic_thd_pct_val inside [0, 5.0] pct_thd', () => {
    const res = verifyHarmonicThdPct({ subjectId: 'power-100-a', measured: 2.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5.0 and invalid inputs', () => {
    expect(verifyHarmonicThdPct({ subjectId: 'power-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyHarmonicThdPct({ subjectId: '', measured: 2.5 })).toThrow('subjectId');
    expect(() => verifyHarmonicThdPct({ subjectId: 'power-100-c', measured: -3 })).toThrow('harmonic_thd_pct_val');
  });
});
