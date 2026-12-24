import { checkRepeatComplaint } from '../../modules/sprint26/repeat-complaint';

describe('checkRepeatComplaint', () => {
  it('passes valid repeat_complaint_val readings within [0, 8] pct', () => {
    const res = checkRepeatComplaint({ targetId: 'tickets-26-a', reading: 4.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 8 and validates bounds', () => {
    expect(checkRepeatComplaint({ targetId: 'tickets-26-b', reading: 12.0 }).passed).toBe(false);
    expect(() => checkRepeatComplaint({ targetId: '', reading: 4.0 })).toThrow('targetId');
    expect(() => checkRepeatComplaint({ targetId: 'tickets-26-c', reading: -2 })).toThrow('repeat_complaint_val');
  });
});
