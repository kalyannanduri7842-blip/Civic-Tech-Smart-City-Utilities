import { describe, expect, it } from 'vitest';
import { settleSolarNetMetering } from '../../services/cityops25/solar-net-metering';

describe('settleSolarNetMetering', () => {
  it('nets solar grid exports cleanly and tracks carryover surplus', () => {
    expect(settleSolarNetMetering(120, 150, 7, 3.5)).toEqual({
      netImportKwh: 0,
      creditCarryoverKwh: 30,
      amountDue: -105,
    });
  });
});
