import { checkWardGisQueryMs } from '../../modules/sprint26/ward-gis-query-ms';

describe('checkWardGisQueryMs', () => {
  it('passes valid ward_gis_query_ms_val readings within [2, 250] ms', () => {
    const res = checkWardGisQueryMs({ targetId: 'db-26-a', reading: 126.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 250 and validates bounds', () => {
    expect(checkWardGisQueryMs({ targetId: 'db-26-b', reading: 312.0 }).passed).toBe(false);
    expect(() => checkWardGisQueryMs({ targetId: '', reading: 126.0 })).toThrow('targetId');
    expect(() => checkWardGisQueryMs({ targetId: 'db-26-c', reading: -2 })).toThrow('ward_gis_query_ms_val');
  });
});
