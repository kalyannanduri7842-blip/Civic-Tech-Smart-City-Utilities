import { verifyDigUtilityNoc } from '../../modules/sprint100/dig-utility-noc';

describe('verifyDigUtilityNoc', () => {
  it('passes valid dig_utility_noc_val inside [1, 10] days', () => {
    const res = verifyDigUtilityNoc({ subjectId: 'permits-100-a', measured: 5.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 10 and invalid inputs', () => {
    expect(verifyDigUtilityNoc({ subjectId: 'permits-100-b', measured: 14.0 }).passed).toBe(false);
    expect(() => verifyDigUtilityNoc({ subjectId: '', measured: 5.5 })).toThrow('subjectId');
    expect(() => verifyDigUtilityNoc({ subjectId: 'permits-100-c', measured: -3 })).toThrow('dig_utility_noc_val');
  });
});
