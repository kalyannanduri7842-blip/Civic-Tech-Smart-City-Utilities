import { verifySoilEcTurf } from '../../modules/sprint100/soil-ec-turf';

describe('verifySoilEcTurf', () => {
  it('passes valid soil_ec_turf_val inside [0.1, 1.8] dS_per_m', () => {
    const res = verifySoilEcTurf({ subjectId: 'parks-100-a', measured: 0.95 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1.8 and invalid inputs', () => {
    expect(verifySoilEcTurf({ subjectId: 'parks-100-b', measured: 5.8 }).passed).toBe(false);
    expect(() => verifySoilEcTurf({ subjectId: '', measured: 0.95 })).toThrow('subjectId');
    expect(() => verifySoilEcTurf({ subjectId: 'parks-100-c', measured: -3 })).toThrow('soil_ec_turf_val');
  });
});
