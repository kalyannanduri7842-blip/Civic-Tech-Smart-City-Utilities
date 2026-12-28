import { verifyCanopyShadePct } from '../../modules/sprint100/canopy-shade-pct';

describe('verifyCanopyShadePct', () => {
  it('passes valid canopy_shade_pct_val inside [25, 80] pct_cover', () => {
    const res = verifyCanopyShadePct({ subjectId: 'parks-100-a', measured: 52.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 80 and invalid inputs', () => {
    expect(verifyCanopyShadePct({ subjectId: 'parks-100-b', measured: 93.75 }).passed).toBe(false);
    expect(() => verifyCanopyShadePct({ subjectId: '', measured: 52.5 })).toThrow('subjectId');
    expect(() => verifyCanopyShadePct({ subjectId: 'parks-100-c', measured: -3 })).toThrow('canopy_shade_pct_val');
  });
});
