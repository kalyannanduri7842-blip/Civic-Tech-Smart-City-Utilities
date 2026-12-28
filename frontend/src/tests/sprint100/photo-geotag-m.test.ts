import { verifyPhotoGeotagM } from '../../modules/sprint100/photo-geotag-m';

describe('verifyPhotoGeotagM', () => {
  it('passes valid photo_geotag_m_val inside [0, 50] meters', () => {
    const res = verifyPhotoGeotagM({ subjectId: 'tickets-100-a', measured: 25.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 50 and invalid inputs', () => {
    expect(verifyPhotoGeotagM({ subjectId: 'tickets-100-b', measured: 62.5 }).passed).toBe(false);
    expect(() => verifyPhotoGeotagM({ subjectId: '', measured: 25.0 })).toThrow('subjectId');
    expect(() => verifyPhotoGeotagM({ subjectId: 'tickets-100-c', measured: -3 })).toThrow('photo_geotag_m_val');
  });
});
