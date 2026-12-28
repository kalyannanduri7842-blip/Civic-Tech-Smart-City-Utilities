import { verifyBikeDockBalance } from '../../modules/sprint100/bike-dock-balance';

describe('verifyBikeDockBalance', () => {
  it('passes valid bike_dock_balance_val inside [20, 85] pct_full', () => {
    const res = verifyBikeDockBalance({ subjectId: 'transit-100-a', measured: 52.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 85 and invalid inputs', () => {
    expect(verifyBikeDockBalance({ subjectId: 'transit-100-b', measured: 101.25 }).passed).toBe(false);
    expect(() => verifyBikeDockBalance({ subjectId: '', measured: 52.5 })).toThrow('subjectId');
    expect(() => verifyBikeDockBalance({ subjectId: 'transit-100-c', measured: -3 })).toThrow('bike_dock_balance_val');
  });
});
