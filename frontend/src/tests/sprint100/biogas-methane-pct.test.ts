import { verifyBiogasMethanePct } from '../../modules/sprint100/biogas-methane-pct';

describe('verifyBiogasMethanePct', () => {
  it('passes valid biogas_methane_pct_val inside [55, 80] pct_ch4', () => {
    const res = verifyBiogasMethanePct({ subjectId: 'waste-100-a', measured: 67.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 80 and invalid inputs', () => {
    expect(verifyBiogasMethanePct({ subjectId: 'waste-100-b', measured: 86.25 }).passed).toBe(false);
    expect(() => verifyBiogasMethanePct({ subjectId: '', measured: 67.5 })).toThrow('subjectId');
    expect(() => verifyBiogasMethanePct({ subjectId: 'waste-100-c', measured: -3 })).toThrow('biogas_methane_pct_val');
  });
});
