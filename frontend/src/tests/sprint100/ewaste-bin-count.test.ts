import { verifyEwasteBinCount } from '../../modules/sprint100/ewaste-bin-count';

describe('verifyEwasteBinCount', () => {
  it('passes valid ewaste_bin_count_val inside [1, 10] kiosks', () => {
    const res = verifyEwasteBinCount({ subjectId: 'waste-100-a', measured: 5.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 10 and invalid inputs', () => {
    expect(verifyEwasteBinCount({ subjectId: 'waste-100-b', measured: 14.0 }).passed).toBe(false);
    expect(() => verifyEwasteBinCount({ subjectId: '', measured: 5.5 })).toThrow('subjectId');
    expect(() => verifyEwasteBinCount({ subjectId: 'waste-100-c', measured: -3 })).toThrow('ewaste_bin_count_val');
  });
});
