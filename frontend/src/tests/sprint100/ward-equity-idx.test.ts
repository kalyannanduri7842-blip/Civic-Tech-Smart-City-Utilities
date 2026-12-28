import { verifyWardEquityIdx } from '../../modules/sprint100/ward-equity-idx';

describe('verifyWardEquityIdx', () => {
  it('passes valid ward_equity_idx_val inside [0, 12] pct_var', () => {
    const res = verifyWardEquityIdx({ subjectId: 'analytics-100-a', measured: 6.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 12 and invalid inputs', () => {
    expect(verifyWardEquityIdx({ subjectId: 'analytics-100-b', measured: 16.0 }).passed).toBe(false);
    expect(() => verifyWardEquityIdx({ subjectId: '', measured: 6.0 })).toThrow('subjectId');
    expect(() => verifyWardEquityIdx({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('ward_equity_idx_val');
  });
});
