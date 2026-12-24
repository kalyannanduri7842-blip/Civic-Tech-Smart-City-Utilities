import { checkUpiBillReconcile } from '../../modules/sprint26/upi-bill-reconcile';

describe('checkUpiBillReconcile', () => {
  it('passes valid upi_bill_reconcile_val readings within [99, 100] pct', () => {
    const res = checkUpiBillReconcile({ targetId: 'billing-26-a', reading: 99.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkUpiBillReconcile({ targetId: 'billing-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkUpiBillReconcile({ targetId: '', reading: 99.5 })).toThrow('targetId');
    expect(() => checkUpiBillReconcile({ targetId: 'billing-26-c', reading: -2 })).toThrow('upi_bill_reconcile_val');
  });
});
