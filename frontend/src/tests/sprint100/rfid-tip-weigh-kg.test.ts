import { verifyRfidTipWeighKg } from '../../modules/sprint100/rfid-tip-weigh-kg';

describe('verifyRfidTipWeighKg', () => {
  it('passes valid rfid_tip_weigh_kg_val inside [10, 950] kg', () => {
    const res = verifyRfidTipWeighKg({ subjectId: 'waste-100-a', measured: 480.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 950 and invalid inputs', () => {
    expect(verifyRfidTipWeighKg({ subjectId: 'waste-100-b', measured: 1185.0 }).passed).toBe(false);
    expect(() => verifyRfidTipWeighKg({ subjectId: '', measured: 480.0 })).toThrow('subjectId');
    expect(() => verifyRfidTipWeighKg({ subjectId: 'waste-100-c', measured: -3 })).toThrow('rfid_tip_weigh_kg_val');
  });
});
