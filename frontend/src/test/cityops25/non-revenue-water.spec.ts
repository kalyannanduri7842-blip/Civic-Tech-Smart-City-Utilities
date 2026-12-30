import { describe, expect, it } from 'vitest';
import { analyzeNonRevenueWater } from '../../services/cityops25/non-revenue-water';

describe('analyzeNonRevenueWater', () => {
  it('flags DMAs exceeding 20% non-revenue distribution loss', () => {
    expect(analyzeNonRevenueWater(1000, 720)).toEqual({ lossPct: 28, leakInvestigationRequired: true });
    expect(analyzeNonRevenueWater(1000, 860)).toEqual({ lossPct: 14, leakInvestigationRequired: false });
  });
});
