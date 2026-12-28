import { verifyOutageSaidiMin } from '../../modules/sprint100/outage-saidi-min';

describe('verifyOutageSaidiMin', () => {
  it('passes valid outage_saidi_min_val inside [0, 45] minutes', () => {
    const res = verifyOutageSaidiMin({ subjectId: 'power-100-a', measured: 22.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 45 and invalid inputs', () => {
    expect(verifyOutageSaidiMin({ subjectId: 'power-100-b', measured: 56.25 }).passed).toBe(false);
    expect(() => verifyOutageSaidiMin({ subjectId: '', measured: 22.5 })).toThrow('subjectId');
    expect(() => verifyOutageSaidiMin({ subjectId: 'power-100-c', measured: -3 })).toThrow('outage_saidi_min_val');
  });
});
