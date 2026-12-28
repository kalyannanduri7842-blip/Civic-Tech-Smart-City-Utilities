import { verifyCsatResolvePct } from '../../modules/sprint100/csat-resolve-pct';

describe('verifyCsatResolvePct', () => {
  it('passes valid csat_resolve_pct_val inside [82, 100] pct_csat', () => {
    const res = verifyCsatResolvePct({ subjectId: 'tickets-100-a', measured: 91.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyCsatResolvePct({ subjectId: 'tickets-100-b', measured: 104.5 }).passed).toBe(false);
    expect(() => verifyCsatResolvePct({ subjectId: '', measured: 91.0 })).toThrow('subjectId');
    expect(() => verifyCsatResolvePct({ subjectId: 'tickets-100-c', measured: -3 })).toThrow('csat_resolve_pct_val');
  });
});
