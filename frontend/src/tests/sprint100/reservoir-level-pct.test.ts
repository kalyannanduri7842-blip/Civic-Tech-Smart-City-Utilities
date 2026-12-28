import { verifyReservoirLevelPct } from '../../modules/sprint100/reservoir-level-pct';

describe('verifyReservoirLevelPct', () => {
  it('passes valid reservoir_level_pct_val inside [35, 95] pct_full', () => {
    const res = verifyReservoirLevelPct({ subjectId: 'water-100-a', measured: 65.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 95 and invalid inputs', () => {
    expect(verifyReservoirLevelPct({ subjectId: 'water-100-b', measured: 110.0 }).passed).toBe(false);
    expect(() => verifyReservoirLevelPct({ subjectId: '', measured: 65.0 })).toThrow('subjectId');
    expect(() => verifyReservoirLevelPct({ subjectId: 'water-100-c', measured: -3 })).toThrow('reservoir_level_pct_val');
  });
});
