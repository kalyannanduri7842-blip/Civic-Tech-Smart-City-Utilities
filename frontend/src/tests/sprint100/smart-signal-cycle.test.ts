import { verifySmartSignalCycle } from '../../modules/sprint100/smart-signal-cycle';

describe('verifySmartSignalCycle', () => {
  it('passes valid smart_signal_cycle_val inside [30, 120] seconds', () => {
    const res = verifySmartSignalCycle({ subjectId: 'transit-100-a', measured: 75.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 120 and invalid inputs', () => {
    expect(verifySmartSignalCycle({ subjectId: 'transit-100-b', measured: 142.5 }).passed).toBe(false);
    expect(() => verifySmartSignalCycle({ subjectId: '', measured: 75.0 })).toThrow('subjectId');
    expect(() => verifySmartSignalCycle({ subjectId: 'transit-100-c', measured: -3 })).toThrow('smart_signal_cycle_val');
  });
});
