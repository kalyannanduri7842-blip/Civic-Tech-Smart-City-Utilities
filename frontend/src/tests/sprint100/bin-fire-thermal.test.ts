import { verifyBinFireThermal } from '../../modules/sprint100/bin-fire-thermal';

describe('verifyBinFireThermal', () => {
  it('passes valid bin_fire_thermal_val inside [0, 65] C', () => {
    const res = verifyBinFireThermal({ subjectId: 'waste-100-a', measured: 32.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 65 and invalid inputs', () => {
    expect(verifyBinFireThermal({ subjectId: 'waste-100-b', measured: 81.25 }).passed).toBe(false);
    expect(() => verifyBinFireThermal({ subjectId: '', measured: 32.5 })).toThrow('subjectId');
    expect(() => verifyBinFireThermal({ subjectId: 'waste-100-c', measured: -3 })).toThrow('bin_fire_thermal_val');
  });
});
