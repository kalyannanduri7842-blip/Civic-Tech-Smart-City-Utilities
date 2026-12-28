import { verifySubstationOilC } from '../../modules/sprint100/substation-oil-c';

describe('verifySubstationOilC', () => {
  it('passes valid substation_oil_c_val inside [20, 78] C', () => {
    const res = verifySubstationOilC({ subjectId: 'power-100-a', measured: 49.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 78 and invalid inputs', () => {
    expect(verifySubstationOilC({ subjectId: 'power-100-b', measured: 92.5 }).passed).toBe(false);
    expect(() => verifySubstationOilC({ subjectId: '', measured: 49.0 })).toThrow('subjectId');
    expect(() => verifySubstationOilC({ subjectId: 'power-100-c', measured: -3 })).toThrow('substation_oil_c_val');
  });
});
