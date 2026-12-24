import { checkAlertMqttLag } from '../../modules/sprint26/alert-mqtt-lag';

describe('checkAlertMqttLag', () => {
  it('passes valid alert_mqtt_lag_val readings within [0, 1000] ms', () => {
    const res = checkAlertMqttLag({ targetId: 'devops-26-a', reading: 500.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 1000 and validates bounds', () => {
    expect(checkAlertMqttLag({ targetId: 'devops-26-b', reading: 1250.0 }).passed).toBe(false);
    expect(() => checkAlertMqttLag({ targetId: '', reading: 500.0 })).toThrow('targetId');
    expect(() => checkAlertMqttLag({ targetId: 'devops-26-c', reading: -2 })).toThrow('alert_mqtt_lag_val');
  });
});
