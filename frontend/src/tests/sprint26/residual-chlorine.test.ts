import { checkResidualChlorine } from '../../modules/sprint26/residual-chlorine';

describe('checkResidualChlorine', () => {
  it('passes valid residual_chlorine_val readings within [0.2, 1.5] mg_per_l', () => {
    const res = checkResidualChlorine({ targetId: 'water-26-a', reading: 0.85 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 1.5 and validates bounds', () => {
    expect(checkResidualChlorine({ targetId: 'water-26-b', reading: 5.5 }).passed).toBe(false);
    expect(() => checkResidualChlorine({ targetId: '', reading: 0.85 })).toThrow('targetId');
    expect(() => checkResidualChlorine({ targetId: 'water-26-c', reading: -2 })).toThrow('residual_chlorine_val');
  });
});
