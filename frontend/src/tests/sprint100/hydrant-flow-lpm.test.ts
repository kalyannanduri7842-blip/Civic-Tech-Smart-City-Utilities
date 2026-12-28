import { verifyHydrantFlowLpm } from '../../modules/sprint100/hydrant-flow-lpm';

describe('verifyHydrantFlowLpm', () => {
  it('passes valid hydrant_flow_lpm_val inside [1500, 4500] lpm', () => {
    const res = verifyHydrantFlowLpm({ subjectId: 'emergency-100-a', measured: 3000.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4500 and invalid inputs', () => {
    expect(verifyHydrantFlowLpm({ subjectId: 'emergency-100-b', measured: 5250.0 }).passed).toBe(false);
    expect(() => verifyHydrantFlowLpm({ subjectId: '', measured: 3000.0 })).toThrow('subjectId');
    expect(() => verifyHydrantFlowLpm({ subjectId: 'emergency-100-c', measured: -3 })).toThrow('hydrant_flow_lpm_val');
  });
});
