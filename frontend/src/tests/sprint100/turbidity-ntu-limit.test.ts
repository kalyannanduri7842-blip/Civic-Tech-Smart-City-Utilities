import { verifyTurbidityNtuLimit } from '../../modules/sprint100/turbidity-ntu-limit';

describe('verifyTurbidityNtuLimit', () => {
  it('passes valid turbidity_ntu_limit_val inside [0.05, 1.0] NTU', () => {
    const res = verifyTurbidityNtuLimit({ subjectId: 'water-100-a', measured: 0.53 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1.0 and invalid inputs', () => {
    expect(verifyTurbidityNtuLimit({ subjectId: 'water-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyTurbidityNtuLimit({ subjectId: '', measured: 0.53 })).toThrow('subjectId');
    expect(() => verifyTurbidityNtuLimit({ subjectId: 'water-100-c', measured: -3 })).toThrow('turbidity_ntu_limit_val');
  });
});
