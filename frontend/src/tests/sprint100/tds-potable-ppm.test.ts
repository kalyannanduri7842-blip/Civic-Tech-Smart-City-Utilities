import { verifyTdsPotablePpm } from '../../modules/sprint100/tds-potable-ppm';

describe('verifyTdsPotablePpm', () => {
  it('passes valid tds_potable_ppm_val inside [50, 500] ppm', () => {
    const res = verifyTdsPotablePpm({ subjectId: 'water-100-a', measured: 275.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 500 and invalid inputs', () => {
    expect(verifyTdsPotablePpm({ subjectId: 'water-100-b', measured: 612.5 }).passed).toBe(false);
    expect(() => verifyTdsPotablePpm({ subjectId: '', measured: 275.0 })).toThrow('subjectId');
    expect(() => verifyTdsPotablePpm({ subjectId: 'water-100-c', measured: -3 })).toThrow('tds_potable_ppm_val');
  });
});
