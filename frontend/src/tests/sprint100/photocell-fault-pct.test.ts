import { verifyPhotocellFaultPct } from '../../modules/sprint100/photocell-fault-pct';

describe('verifyPhotocellFaultPct', () => {
  it('passes valid photocell_fault_pct_val inside [0, 1.5] pct', () => {
    const res = verifyPhotocellFaultPct({ subjectId: 'lighting-100-a', measured: 0.75 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1.5 and invalid inputs', () => {
    expect(verifyPhotocellFaultPct({ subjectId: 'lighting-100-b', measured: 5.5 }).passed).toBe(false);
    expect(() => verifyPhotocellFaultPct({ subjectId: '', measured: 0.75 })).toThrow('subjectId');
    expect(() => verifyPhotocellFaultPct({ subjectId: 'lighting-100-c', measured: -3 })).toThrow('photocell_fault_pct_val');
  });
});
