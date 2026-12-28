import { verifyTideGateSeal } from '../../modules/sprint100/tide-gate-seal';

describe('verifyTideGateSeal', () => {
  it('passes valid tide_gate_seal_val inside [98, 100] pct_seal', () => {
    const res = verifyTideGateSeal({ subjectId: 'drainage-100-a', measured: 99.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyTideGateSeal({ subjectId: 'drainage-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyTideGateSeal({ subjectId: '', measured: 99.0 })).toThrow('subjectId');
    expect(() => verifyTideGateSeal({ subjectId: 'drainage-100-c', measured: -3 })).toThrow('tide_gate_seal_val');
  });
});
