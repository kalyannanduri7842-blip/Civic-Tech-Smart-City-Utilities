import { checkPm25AqiThreshold } from '../../modules/sprint26/pm25-aqi-threshold';

describe('checkPm25AqiThreshold', () => {
  it('passes valid pm25_aqi_threshold_val readings within [0, 150] aqi', () => {
    const res = checkPm25AqiThreshold({ targetId: 'air-26-a', reading: 75.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 150 and validates bounds', () => {
    expect(checkPm25AqiThreshold({ targetId: 'air-26-b', reading: 187.5 }).passed).toBe(false);
    expect(() => checkPm25AqiThreshold({ targetId: '', reading: 75.0 })).toThrow('targetId');
    expect(() => checkPm25AqiThreshold({ targetId: 'air-26-c', reading: -2 })).toThrow('pm25_aqi_threshold_val');
  });
});
