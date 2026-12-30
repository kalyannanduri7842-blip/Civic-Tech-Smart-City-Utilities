import { describe, expect, it } from 'vitest';
import { sanitizeTelemetryPage } from '../../services/cityops25/telemetry-query-clamp';

describe('sanitizeTelemetryPage', () => {
  it('clamps feed size bounds and falls back safely on invalid sort fields', () => {
    expect(sanitizeTelemetryPage(-3, 999, 'secret')).toEqual({ page: 0, size: 200, sortField: 'recordedAt' });
    expect(sanitizeTelemetryPage(1, 25, 'wardCode')).toEqual({ page: 1, size: 25, sortField: 'wardCode' });
  });
});
