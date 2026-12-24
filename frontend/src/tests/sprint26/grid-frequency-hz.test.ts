import { checkGridFrequencyHz } from '../../modules/sprint26/grid-frequency-hz';

describe('checkGridFrequencyHz', () => {
  it('passes valid grid_frequency_hz_val readings within [49.7, 50.3] Hz', () => {
    const res = checkGridFrequencyHz({ targetId: 'power-26-a', reading: 50.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 50.3 and validates bounds', () => {
    expect(checkGridFrequencyHz({ targetId: 'power-26-b', reading: 54.3 }).passed).toBe(false);
    expect(() => checkGridFrequencyHz({ targetId: '', reading: 50.0 })).toThrow('targetId');
    expect(() => checkGridFrequencyHz({ targetId: 'power-26-c', reading: -2 })).toThrow('grid_frequency_hz_val');
  });
});
