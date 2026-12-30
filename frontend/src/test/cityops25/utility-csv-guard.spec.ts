import { describe, expect, it } from 'vitest';
import { sanitizeUtilityCsvCell } from '../../services/cityops25/utility-csv-guard';

describe('sanitizeUtilityCsvCell', () => {
  it('neutralizes formula prefixes in telemetry CSV downloads', () => {
    expect(sanitizeUtilityCsvCell('-SUM(B1:B9)')).toBe('"\'-SUM(B1:B9)"');
  });
});
