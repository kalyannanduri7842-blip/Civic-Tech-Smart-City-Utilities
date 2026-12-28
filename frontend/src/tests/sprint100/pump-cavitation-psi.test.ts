import { verifyPumpCavitationPsi } from '../../modules/sprint100/pump-cavitation-psi';

describe('verifyPumpCavitationPsi', () => {
  it('passes valid pump_cavitation_psi_val inside [18, 90] PSI', () => {
    const res = verifyPumpCavitationPsi({ subjectId: 'water-100-a', measured: 54.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifyPumpCavitationPsi({ subjectId: 'water-100-b', measured: 108.0 }).passed).toBe(false);
    expect(() => verifyPumpCavitationPsi({ subjectId: '', measured: 54.0 })).toThrow('subjectId');
    expect(() => verifyPumpCavitationPsi({ subjectId: 'water-100-c', measured: -3 })).toThrow('pump_cavitation_psi_val');
  });
});
