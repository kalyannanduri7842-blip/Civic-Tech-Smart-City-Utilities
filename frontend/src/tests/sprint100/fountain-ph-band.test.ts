import { verifyFountainPhBand } from '../../modules/sprint100/fountain-ph-band';

describe('verifyFountainPhBand', () => {
  it('passes valid fountain_ph_band_val inside [6.8, 7.6] ph', () => {
    const res = verifyFountainPhBand({ subjectId: 'parks-100-a', measured: 7.2 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 7.6 and invalid inputs', () => {
    expect(verifyFountainPhBand({ subjectId: 'parks-100-b', measured: 11.6 }).passed).toBe(false);
    expect(() => verifyFountainPhBand({ subjectId: '', measured: 7.2 })).toThrow('subjectId');
    expect(() => verifyFountainPhBand({ subjectId: 'parks-100-c', measured: -3 })).toThrow('fountain_ph_band_val');
  });
});
