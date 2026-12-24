import { checkCitizen311Ack } from '../../modules/sprint26/citizen-311-ack';

describe('checkCitizen311Ack', () => {
  it('passes valid citizen_311_ack_val readings within [1, 120] mins', () => {
    const res = checkCitizen311Ack({ targetId: 'tickets-26-a', reading: 60.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 120 and validates bounds', () => {
    expect(checkCitizen311Ack({ targetId: 'tickets-26-b', reading: 149.75 }).passed).toBe(false);
    expect(() => checkCitizen311Ack({ targetId: '', reading: 60.5 })).toThrow('targetId');
    expect(() => checkCitizen311Ack({ targetId: 'tickets-26-c', reading: -2 })).toThrow('citizen_311_ack_val');
  });
});
