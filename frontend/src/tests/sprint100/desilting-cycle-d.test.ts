import { verifyDesiltingCycleD } from '../../modules/sprint100/desilting-cycle-d';

describe('verifyDesiltingCycleD', () => {
  it('passes valid desilting_cycle_d_val inside [1, 90] days', () => {
    const res = verifyDesiltingCycleD({ subjectId: 'water-100-a', measured: 45.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifyDesiltingCycleD({ subjectId: 'water-100-b', measured: 112.25 }).passed).toBe(false);
    expect(() => verifyDesiltingCycleD({ subjectId: '', measured: 45.5 })).toThrow('subjectId');
    expect(() => verifyDesiltingCycleD({ subjectId: 'water-100-c', measured: -3 })).toThrow('desilting_cycle_d_val');
  });
});
