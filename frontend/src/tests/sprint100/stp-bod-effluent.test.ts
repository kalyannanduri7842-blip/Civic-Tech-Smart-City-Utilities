import { verifyStpBodEffluent } from '../../modules/sprint100/stp-bod-effluent';

describe('verifyStpBodEffluent', () => {
  it('passes valid stp_bod_effluent_val inside [0, 10] mg_per_l', () => {
    const res = verifyStpBodEffluent({ subjectId: 'water-100-a', measured: 5.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 10 and invalid inputs', () => {
    expect(verifyStpBodEffluent({ subjectId: 'water-100-b', measured: 14.0 }).passed).toBe(false);
    expect(() => verifyStpBodEffluent({ subjectId: '', measured: 5.0 })).toThrow('subjectId');
    expect(() => verifyStpBodEffluent({ subjectId: 'water-100-c', measured: -3 })).toThrow('stp_bod_effluent_val');
  });
});
