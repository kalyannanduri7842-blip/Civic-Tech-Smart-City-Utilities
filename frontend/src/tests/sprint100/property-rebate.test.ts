import { verifyPropertyRebate } from '../../modules/sprint100/property-rebate';

describe('verifyPropertyRebate', () => {
  it('passes valid property_rebate_val inside [0, 10] pct_rebate', () => {
    const res = verifyPropertyRebate({ subjectId: 'billing-100-a', measured: 5.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 10 and invalid inputs', () => {
    expect(verifyPropertyRebate({ subjectId: 'billing-100-b', measured: 14.0 }).passed).toBe(false);
    expect(() => verifyPropertyRebate({ subjectId: '', measured: 5.0 })).toThrow('subjectId');
    expect(() => verifyPropertyRebate({ subjectId: 'billing-100-c', measured: -3 })).toThrow('property_rebate_val');
  });
});
