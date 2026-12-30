import { describe, expect, it } from 'vitest';
import { isProbablePipeBurst } from '../../services/cityops25/water-pressure-drop';

describe('isProbablePipeBurst', () => {
  it('flags steep main-line pressure drops and low boil-water PSI', () => {
    expect(isProbablePipeBurst(60, 38)).toBe(true);
    expect(isProbablePipeBurst(60, 52)).toBe(false);
  });
});
