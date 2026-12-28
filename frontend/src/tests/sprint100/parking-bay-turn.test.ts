import { verifyParkingBayTurn } from '../../modules/sprint100/parking-bay-turn';

describe('verifyParkingBayTurn', () => {
  it('passes valid parking_bay_turn_val inside [15, 180] minutes', () => {
    const res = verifyParkingBayTurn({ subjectId: 'transit-100-a', measured: 97.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 180 and invalid inputs', () => {
    expect(verifyParkingBayTurn({ subjectId: 'transit-100-b', measured: 221.25 }).passed).toBe(false);
    expect(() => verifyParkingBayTurn({ subjectId: '', measured: 97.5 })).toThrow('subjectId');
    expect(() => verifyParkingBayTurn({ subjectId: 'transit-100-c', measured: -3 })).toThrow('parking_bay_turn_val');
  });
});
