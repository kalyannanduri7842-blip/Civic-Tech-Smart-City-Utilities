import { describe, expect, it } from 'vitest';
import { isValidSmartMeterSerial } from '../../services/cityops25/meter-serial-luhn';

describe('isValidSmartMeterSerial', () => {
  it('validates Luhn smart meter serials accurately', () => {
    expect(isValidSmartMeterSerial('79927398713')).toBe(true);
    expect(isValidSmartMeterSerial('79927398714')).toBe(false);
  });
});
