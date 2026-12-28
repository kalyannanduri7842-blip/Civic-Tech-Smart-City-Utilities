import { verifyFerryRiverFlow } from '../../modules/sprint100/ferry-river-flow';

describe('verifyFerryRiverFlow', () => {
  it('passes valid ferry_river_flow_val inside [0.1, 3.5] m_per_s', () => {
    const res = verifyFerryRiverFlow({ subjectId: 'transit-100-a', measured: 1.8 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 3.5 and invalid inputs', () => {
    expect(verifyFerryRiverFlow({ subjectId: 'transit-100-b', measured: 7.5 }).passed).toBe(false);
    expect(() => verifyFerryRiverFlow({ subjectId: '', measured: 1.8 })).toThrow('subjectId');
    expect(() => verifyFerryRiverFlow({ subjectId: 'transit-100-c', measured: -3 })).toThrow('ferry_river_flow_val');
  });
});
