import { verifyMqttQosDropPct } from '../../modules/sprint100/mqtt-qos-drop-pct';

describe('verifyMqttQosDropPct', () => {
  it('passes valid mqtt_qos_drop_pct_val inside [0, 0.2] pct_drop', () => {
    const res = verifyMqttQosDropPct({ subjectId: 'devops-100-a', measured: 0.1 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 0.2 and invalid inputs', () => {
    expect(verifyMqttQosDropPct({ subjectId: 'devops-100-b', measured: 4.2 }).passed).toBe(false);
    expect(() => verifyMqttQosDropPct({ subjectId: '', measured: 0.1 })).toThrow('subjectId');
    expect(() => verifyMqttQosDropPct({ subjectId: 'devops-100-c', measured: -3 })).toThrow('mqtt_qos_drop_pct_val');
  });
});
