import { verifySubsidyDbtPct } from '../../modules/sprint100/subsidy-dbt-pct';

describe('verifySubsidyDbtPct', () => {
  it('passes valid subsidy_dbt_pct_val inside [98, 100] pct', () => {
    const res = verifySubsidyDbtPct({ subjectId: 'billing-100-a', measured: 99.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifySubsidyDbtPct({ subjectId: 'billing-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifySubsidyDbtPct({ subjectId: '', measured: 99.0 })).toThrow('subjectId');
    expect(() => verifySubsidyDbtPct({ subjectId: 'billing-100-c', measured: -3 })).toThrow('subsidy_dbt_pct_val');
  });
});
