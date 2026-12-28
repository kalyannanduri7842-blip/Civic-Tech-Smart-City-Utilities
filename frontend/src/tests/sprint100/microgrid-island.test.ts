import { verifyMicrogridIsland } from '../../modules/sprint100/microgrid-island';

describe('verifyMicrogridIsland', () => {
  it('passes valid microgrid_island_val inside [5, 200] ms', () => {
    const res = verifyMicrogridIsland({ subjectId: 'power-100-a', measured: 102.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 200 and invalid inputs', () => {
    expect(verifyMicrogridIsland({ subjectId: 'power-100-b', measured: 248.75 }).passed).toBe(false);
    expect(() => verifyMicrogridIsland({ subjectId: '', measured: 102.5 })).toThrow('subjectId');
    expect(() => verifyMicrogridIsland({ subjectId: 'power-100-c', measured: -3 })).toThrow('microgrid_island_val');
  });
});
