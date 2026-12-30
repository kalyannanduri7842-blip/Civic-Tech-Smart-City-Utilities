import { describe, expect, it } from 'vitest';
import { checkScadaLiveness } from '../../services/cityops25/scada-heartbeat';

describe('checkScadaLiveness', () => {
  it('flags offline telemetry nodes beyond 300s gap', () => {
    expect(checkScadaLiveness(1000, 1045)).toBe('ONLINE');
    expect(checkScadaLiveness(1000, 1350)).toBe('OFFLINE');
  });
});
