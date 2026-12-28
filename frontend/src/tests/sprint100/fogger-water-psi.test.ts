import { verifyFoggerWaterPsi } from '../../modules/sprint100/fogger-water-psi';

describe('verifyFoggerWaterPsi', () => {
  it('passes valid fogger_water_psi_val inside [120, 280] PSI', () => {
    const res = verifyFoggerWaterPsi({ subjectId: 'air-100-a', measured: 200.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 280 and invalid inputs', () => {
    expect(verifyFoggerWaterPsi({ subjectId: 'air-100-b', measured: 320.0 }).passed).toBe(false);
    expect(() => verifyFoggerWaterPsi({ subjectId: '', measured: 200.0 })).toThrow('subjectId');
    expect(() => verifyFoggerWaterPsi({ subjectId: 'air-100-c', measured: -3 })).toThrow('fogger_water_psi_val');
  });
});
