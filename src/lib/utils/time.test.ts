import { describe, it, expect } from 'vitest';
import { parseTimeString } from './time';

describe('parseTimeString', () => {
  const baseDate = new Date(2026, 5, 15, 0, 0, 0, 0);

  it('parses 24h time strings', () => {
    const result = parseTimeString('17:45', baseDate);
    expect(result).not.toBeNull();
    expect(result?.getHours()).toBe(17);
    expect(result?.getMinutes()).toBe(45);
  });

  it('parses 12h AM/PM including noon and midnight', () => {
    const midnight = parseTimeString('12:05 AM', baseDate);
    expect(midnight?.getHours()).toBe(0);
    expect(midnight?.getMinutes()).toBe(5);

    const noon = parseTimeString('12:30 PM', baseDate);
    expect(noon?.getHours()).toBe(12);
    expect(noon?.getMinutes()).toBe(30);

    const evening = parseTimeString('6:15 PM', baseDate);
    expect(evening?.getHours()).toBe(18);
    expect(evening?.getMinutes()).toBe(15);
  });

  it('returns null for empty or unparseable strings like high-latitude -----', () => {
    expect(parseTimeString('', baseDate)).toBeNull();
    expect(parseTimeString('-----', baseDate)).toBeNull();
    expect(parseTimeString('invalid', baseDate)).toBeNull();
  });
});
