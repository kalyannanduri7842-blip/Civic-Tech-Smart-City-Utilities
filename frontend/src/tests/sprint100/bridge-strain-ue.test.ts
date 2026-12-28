import { verifyBridgeStrainUe } from '../../modules/sprint100/bridge-strain-ue';

describe('verifyBridgeStrainUe', () => {
  it('passes valid bridge_strain_ue_val inside [10, 450] microstrain', () => {
    const res = verifyBridgeStrainUe({ subjectId: 'roads-100-a', measured: 230.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 450 and invalid inputs', () => {
    expect(verifyBridgeStrainUe({ subjectId: 'roads-100-b', measured: 560.0 }).passed).toBe(false);
    expect(() => verifyBridgeStrainUe({ subjectId: '', measured: 230.0 })).toThrow('subjectId');
    expect(() => verifyBridgeStrainUe({ subjectId: 'roads-100-c', measured: -3 })).toThrow('bridge_strain_ue_val');
  });
});
