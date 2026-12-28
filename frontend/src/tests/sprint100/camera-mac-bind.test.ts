import { verifyCameraMacBind } from '../../modules/sprint100/camera-mac-bind';

describe('verifyCameraMacBind', () => {
  it('passes valid camera_mac_bind_val inside [100, 100] pct', () => {
    const res = verifyCameraMacBind({ subjectId: 'security-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyCameraMacBind({ subjectId: 'security-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyCameraMacBind({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyCameraMacBind({ subjectId: 'security-100-c', measured: -3 })).toThrow('camera_mac_bind_val');
  });
});
