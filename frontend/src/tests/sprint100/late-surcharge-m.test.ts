import { verifyLateSurchargeM } from '../../modules/sprint100/late-surcharge-m';

describe('verifyLateSurchargeM', () => {
  it('passes valid late_surcharge_m_val inside [0, 1.5] pct_mo', () => {
    const res = verifyLateSurchargeM({ subjectId: 'billing-100-a', measured: 0.75 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1.5 and invalid inputs', () => {
    expect(verifyLateSurchargeM({ subjectId: 'billing-100-b', measured: 5.5 }).passed).toBe(false);
    expect(() => verifyLateSurchargeM({ subjectId: '', measured: 0.75 })).toThrow('subjectId');
    expect(() => verifyLateSurchargeM({ subjectId: 'billing-100-c', measured: -3 })).toThrow('late_surcharge_m_val');
  });
});
