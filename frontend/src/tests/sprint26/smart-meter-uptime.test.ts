import { checkSmartMeterUptime } from '../../modules/sprint26/smart-meter-uptime';

describe('checkSmartMeterUptime', () => {
  it('passes valid smart_meter_uptime_val readings within [96, 100] pct', () => {
    const res = checkSmartMeterUptime({ targetId: 'power-26-a', reading: 98.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkSmartMeterUptime({ targetId: 'power-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkSmartMeterUptime({ targetId: '', reading: 98.0 })).toThrow('targetId');
    expect(() => checkSmartMeterUptime({ targetId: 'power-26-c', reading: -2 })).toThrow('smart_meter_uptime_val');
  });
});
