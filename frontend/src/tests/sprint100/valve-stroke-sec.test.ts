import { verifyValveStrokeSec } from '../../modules/sprint100/valve-stroke-sec';

describe('verifyValveStrokeSec', () => {
  it('passes valid valve_stroke_sec_val inside [10, 45] seconds', () => {
    const res = verifyValveStrokeSec({ subjectId: 'water-100-a', measured: 27.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 45 and invalid inputs', () => {
    expect(verifyValveStrokeSec({ subjectId: 'water-100-b', measured: 53.75 }).passed).toBe(false);
    expect(() => verifyValveStrokeSec({ subjectId: '', measured: 27.5 })).toThrow('subjectId');
    expect(() => verifyValveStrokeSec({ subjectId: 'water-100-c', measured: -3 })).toThrow('valve_stroke_sec_val');
  });
});
