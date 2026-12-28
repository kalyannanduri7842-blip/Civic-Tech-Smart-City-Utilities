import { verifyTreePruningSla } from '../../modules/sprint100/tree-pruning-sla';

describe('verifyTreePruningSla', () => {
  it('passes valid tree_pruning_sla_val inside [1, 12] hours', () => {
    const res = verifyTreePruningSla({ subjectId: 'permits-100-a', measured: 6.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 12 and invalid inputs', () => {
    expect(verifyTreePruningSla({ subjectId: 'permits-100-b', measured: 16.0 }).passed).toBe(false);
    expect(() => verifyTreePruningSla({ subjectId: '', measured: 6.5 })).toThrow('subjectId');
    expect(() => verifyTreePruningSla({ subjectId: 'permits-100-c', measured: -3 })).toThrow('tree_pruning_sla_val');
  });
});
