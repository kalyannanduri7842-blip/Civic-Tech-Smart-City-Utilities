import { verifySlaBreachRate } from '../../modules/sprint100/sla-breach-rate';

describe('verifySlaBreachRate', () => {
  it('passes valid sla_breach_rate_val inside [0, 4] pct_breach', () => {
    const res = verifySlaBreachRate({ subjectId: 'analytics-100-a', measured: 2.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4 and invalid inputs', () => {
    expect(verifySlaBreachRate({ subjectId: 'analytics-100-b', measured: 8.0 }).passed).toBe(false);
    expect(() => verifySlaBreachRate({ subjectId: '', measured: 2.0 })).toThrow('subjectId');
    expect(() => verifySlaBreachRate({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('sla_breach_rate_val');
  });
});
