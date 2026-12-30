import { describe, expect, it } from 'vitest';
import { calculatePm25Aqi } from '../../services/cityops25/pm25-aqi-calc';

describe('calculatePm25Aqi', () => {
  it('interpolates piecewise AQI breakpoints accurately', () => {
    expect(calculatePm25Aqi(12.0)).toEqual({ aqi: 50, category: 'GOOD' });
    expect(calculatePm25Aqi(35.4).category).toBe('MODERATE');
    expect(calculatePm25Aqi(160).category).toBe('VERY_UNHEALTHY');
  });
});
