import { describe, expect, it } from 'vitest';
import { checkTransformerThermal } from '../../services/cityops25/transformer-thermal';

describe('checkTransformerThermal', () => {
  it('triggers cooling boost and emergency load shed cleanly', () => {
    expect(checkTransformerThermal(84, 78)).toBe('COOLING_FAN_BOOST');
    expect(checkTransformerThermal(96, 85)).toBe('EMERGENCY_SHED');
  });
});
