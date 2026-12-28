import { verifyIvrSeniorHold } from '../../modules/sprint100/ivr-senior-hold';

describe('verifyIvrSeniorHold', () => {
  it('passes valid ivr_senior_hold_val inside [2, 45] seconds', () => {
    const res = verifyIvrSeniorHold({ subjectId: 'tickets-100-a', measured: 23.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 45 and invalid inputs', () => {
    expect(verifyIvrSeniorHold({ subjectId: 'tickets-100-b', measured: 55.75 }).passed).toBe(false);
    expect(() => verifyIvrSeniorHold({ subjectId: '', measured: 23.5 })).toThrow('subjectId');
    expect(() => verifyIvrSeniorHold({ subjectId: 'tickets-100-c', measured: -3 })).toThrow('ivr_senior_hold_val');
  });
});
