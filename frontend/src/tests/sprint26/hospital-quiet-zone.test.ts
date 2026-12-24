import { checkHospitalQuietZone } from '../../modules/sprint26/hospital-quiet-zone';

describe('checkHospitalQuietZone', () => {
  it('passes valid hospital_quiet_zone_val readings within [25, 55] dBA', () => {
    const res = checkHospitalQuietZone({ targetId: 'noise-26-a', reading: 40.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 55 and validates bounds', () => {
    expect(checkHospitalQuietZone({ targetId: 'noise-26-b', reading: 62.5 }).passed).toBe(false);
    expect(() => checkHospitalQuietZone({ targetId: '', reading: 40.0 })).toThrow('targetId');
    expect(() => checkHospitalQuietZone({ targetId: 'noise-26-c', reading: -2 })).toThrow('hospital_quiet_zone_val');
  });
});
