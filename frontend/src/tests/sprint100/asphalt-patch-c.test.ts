import { verifyAsphaltPatchC } from '../../modules/sprint100/asphalt-patch-c';

describe('verifyAsphaltPatchC', () => {
  it('passes valid asphalt_patch_c_val inside [135, 175] C', () => {
    const res = verifyAsphaltPatchC({ subjectId: 'roads-100-a', measured: 155.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 175 and invalid inputs', () => {
    expect(verifyAsphaltPatchC({ subjectId: 'roads-100-b', measured: 185.0 }).passed).toBe(false);
    expect(() => verifyAsphaltPatchC({ subjectId: '', measured: 155.0 })).toThrow('subjectId');
    expect(() => verifyAsphaltPatchC({ subjectId: 'roads-100-c', measured: -3 })).toThrow('asphalt_patch_c_val');
  });
});
