import { verifyConstructionCurfew } from '../../modules/sprint100/construction-curfew';

describe('verifyConstructionCurfew', () => {
  it('passes valid construction_curfew_val inside [25, 60] dBA', () => {
    const res = verifyConstructionCurfew({ subjectId: 'noise-100-a', measured: 42.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 60 and invalid inputs', () => {
    expect(verifyConstructionCurfew({ subjectId: 'noise-100-b', measured: 68.75 }).passed).toBe(false);
    expect(() => verifyConstructionCurfew({ subjectId: '', measured: 42.5 })).toThrow('subjectId');
    expect(() => verifyConstructionCurfew({ subjectId: 'noise-100-c', measured: -3 })).toThrow('construction_curfew_val');
  });
});
