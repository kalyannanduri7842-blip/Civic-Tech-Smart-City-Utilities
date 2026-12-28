import { verifyFireNocRenewal } from '../../modules/sprint100/fire-noc-renewal';

describe('verifyFireNocRenewal', () => {
  it('passes valid fire_noc_renewal_val inside [30, 365] days_left', () => {
    const res = verifyFireNocRenewal({ subjectId: 'permits-100-a', measured: 197.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 365 and invalid inputs', () => {
    expect(verifyFireNocRenewal({ subjectId: 'permits-100-b', measured: 448.75 }).passed).toBe(false);
    expect(() => verifyFireNocRenewal({ subjectId: '', measured: 197.5 })).toThrow('subjectId');
    expect(() => verifyFireNocRenewal({ subjectId: 'permits-100-c', measured: -3 })).toThrow('fire_noc_renewal_val');
  });
});
