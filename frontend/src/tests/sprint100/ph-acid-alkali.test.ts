import { verifyPhAcidAlkali } from '../../modules/sprint100/ph-acid-alkali';

describe('verifyPhAcidAlkali', () => {
  it('passes valid ph_acid_alkali_val inside [6.5, 8.5] ph', () => {
    const res = verifyPhAcidAlkali({ subjectId: 'water-100-a', measured: 7.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 8.5 and invalid inputs', () => {
    expect(verifyPhAcidAlkali({ subjectId: 'water-100-b', measured: 12.5 }).passed).toBe(false);
    expect(() => verifyPhAcidAlkali({ subjectId: '', measured: 7.5 })).toThrow('subjectId');
    expect(() => verifyPhAcidAlkali({ subjectId: 'water-100-c', measured: -3 })).toThrow('ph_acid_alkali_val');
  });
});
