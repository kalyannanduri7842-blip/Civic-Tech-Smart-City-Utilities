import { checkSegregationAudit } from '../../modules/sprint26/segregation-audit';

describe('checkSegregationAudit', () => {
  it('passes valid segregation_audit_val readings within [80, 100] pct', () => {
    const res = checkSegregationAudit({ targetId: 'waste-26-a', reading: 90.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkSegregationAudit({ targetId: 'waste-26-b', reading: 105.0 }).passed).toBe(false);
    expect(() => checkSegregationAudit({ targetId: '', reading: 90.0 })).toThrow('targetId');
    expect(() => checkSegregationAudit({ targetId: 'waste-26-c', reading: -2 })).toThrow('segregation_audit_val');
  });
});
