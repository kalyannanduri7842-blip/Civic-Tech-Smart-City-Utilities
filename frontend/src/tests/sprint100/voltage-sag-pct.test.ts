import { verifyVoltageSagPct } from '../../modules/sprint100/voltage-sag-pct';

describe('verifyVoltageSagPct', () => {
  it('passes valid voltage_sag_pct_val inside [0, 6] pct_dev', () => {
    const res = verifyVoltageSagPct({ subjectId: 'power-100-a', measured: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 6 and invalid inputs', () => {
    expect(verifyVoltageSagPct({ subjectId: 'power-100-b', measured: 10.0 }).passed).toBe(false);
    expect(() => verifyVoltageSagPct({ subjectId: '', measured: 3.0 })).toThrow('subjectId');
    expect(() => verifyVoltageSagPct({ subjectId: 'power-100-c', measured: -3 })).toThrow('voltage_sag_pct_val');
  });
});
