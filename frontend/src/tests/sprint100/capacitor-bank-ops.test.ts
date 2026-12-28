import { verifyCapacitorBankOps } from '../../modules/sprint100/capacitor-bank-ops';

describe('verifyCapacitorBankOps', () => {
  it('passes valid capacitor_bank_ops_val inside [0, 12] cycles', () => {
    const res = verifyCapacitorBankOps({ subjectId: 'power-100-a', measured: 6.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 12 and invalid inputs', () => {
    expect(verifyCapacitorBankOps({ subjectId: 'power-100-b', measured: 16.0 }).passed).toBe(false);
    expect(() => verifyCapacitorBankOps({ subjectId: '', measured: 6.0 })).toThrow('subjectId');
    expect(() => verifyCapacitorBankOps({ subjectId: 'power-100-c', measured: -3 })).toThrow('capacitor_bank_ops_val');
  });
});
