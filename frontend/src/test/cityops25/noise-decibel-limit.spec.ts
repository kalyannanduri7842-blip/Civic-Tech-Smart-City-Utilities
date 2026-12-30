import { describe, expect, it } from 'vitest';
import { isNoiseOrdinanceViolation } from '../../services/cityops25/noise-decibel-limit';

describe('isNoiseOrdinanceViolation', () => {
  it('enforces stricter residential night acoustic limits', () => {
    expect(isNoiseOrdinanceViolation(58, 23, false)).toBe(true);
    expect(isNoiseOrdinanceViolation(58, 14, false)).toBe(false);
  });
});
