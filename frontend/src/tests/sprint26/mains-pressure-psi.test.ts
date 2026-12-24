import { checkMainsPressurePsi } from '../../modules/sprint26/mains-pressure-psi';

describe('checkMainsPressurePsi', () => {
  it('passes valid mains_pressure_psi_val readings within [30, 80] PSI', () => {
    const res = checkMainsPressurePsi({ targetId: 'water-26-a', reading: 55.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 80 and validates bounds', () => {
    expect(checkMainsPressurePsi({ targetId: 'water-26-b', reading: 92.5 }).passed).toBe(false);
    expect(() => checkMainsPressurePsi({ targetId: '', reading: 55.0 })).toThrow('targetId');
    expect(() => checkMainsPressurePsi({ targetId: 'water-26-c', reading: -2 })).toThrow('mains_pressure_psi_val');
  });
});
