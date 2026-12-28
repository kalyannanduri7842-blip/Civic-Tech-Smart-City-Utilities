import { verifyHonkingHeatmap } from '../../modules/sprint100/honking-heatmap';

describe('verifyHonkingHeatmap', () => {
  it('passes valid honking_heatmap_val inside [0, 20] bursts_hr', () => {
    const res = verifyHonkingHeatmap({ subjectId: 'noise-100-a', measured: 10.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 20 and invalid inputs', () => {
    expect(verifyHonkingHeatmap({ subjectId: 'noise-100-b', measured: 25.0 }).passed).toBe(false);
    expect(() => verifyHonkingHeatmap({ subjectId: '', measured: 10.0 })).toThrow('subjectId');
    expect(() => verifyHonkingHeatmap({ subjectId: 'noise-100-c', measured: -3 })).toThrow('honking_heatmap_val');
  });
});
