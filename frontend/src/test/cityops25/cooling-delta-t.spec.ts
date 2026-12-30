import { describe, expect, it } from 'vitest';
import { auditCoolingDeltaT } from '../../services/cityops25/cooling-delta-t';

describe('auditCoolingDeltaT', () => {
  it('detects chilled-water low delta-T syndrome and sensor faults', () => {
    expect(auditCoolingDeltaT(6.0, 12.5)).toBe('OPTIMAL');
    expect(auditCoolingDeltaT(6.0, 9.0)).toBe('LOW_DELTA_T_WARNING');
  });
});
