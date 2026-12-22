import { describe, it, expect } from 'vitest';
import { PrayTime } from './index';

describe('PrayTime', () => {
  describe('utcOffset', () => {
    it('should set offset in minutes when passing minutes', () => {
      const pt = new PrayTime();
      pt.utcOffset(420);
      // @ts-ignore
      expect(pt.settings.utcOffset).toBe(420);
    });

    it('should NOT convert small numbers to hours automatically (removing ambiguity)', () => {
      const pt = new PrayTime();
      pt.utcOffset(8);
      // @ts-ignore
      expect(pt.settings.utcOffset).toBe(8); // Now treated as 8 minutes, not 8 hours
    });

    it('should correctly handle "auto"', () => {
      const pt = new PrayTime();
      pt.timezone('Asia/Jakarta');
      pt.utcOffset('auto');
      // @ts-ignore
      expect(pt.settings.utcOffset).toBe('auto');
      // @ts-ignore
      expect(pt.settings.timezone).toBe('Asia/Jakarta');
    });

    it('preserves configured timezone when getTimes is called with default auto timezone', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const withAuto = new PrayTime('NU')
        .timezone('Asia/Jakarta')
        .getTimes(date, [-6.2088, 106.8456]);
      const explicit = new PrayTime('NU').getTimes(
        date,
        [-6.2088, 106.8456],
        'Asia/Jakarta'
      );

      expect(withAuto).toEqual(explicit);
    });
  });

  describe('location changes on reused instance', () => {
    it('recomputes sun positions when longitude changes on the same date', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const reused = new PrayTime('MWL').timezone('UTC');
      reused.location([-6.2088, 106.8456]).getTimes(date);

      const reusedNY = reused.location([40.7128, -74.006]).getTimes(date);
      const freshNY = new PrayTime('MWL')
        .timezone('UTC')
        .location([40.7128, -74.006])
        .getTimes(date);

      expect(reusedNY).toEqual(freshNY);
    });
  });

  describe('getTimes timezone handling', () => {
    it('supports IANA timezone strings without returning invalid times', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const pt = new PrayTime('NU');
      const times = pt.getTimes(date, [-6.2088, 106.8456], 'Asia/Jakarta');

      expect(times.fajr).not.toBe('-----');
      expect(times.dhuhr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.maghrib).toMatch(/^\d{2}:\d{2}$/);
    });

    it('supports numeric UTC offset with DST', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const pt = new PrayTime('ISNA');
      const timesWithDst = pt.getTimes(date, [40.7128, -74.006], -5, 1);
      const timesDirect = new PrayTime('ISNA')
        .location([40.7128, -74.006])
        .utcOffset(-240)
        .getTimes(date);

      expect(timesWithDst).toEqual(timesDirect);
    });
  });

  describe('minute-based maghrib/isha parameters', () => {
    it('does not spuriously trigger high-latitude adjustment for Makkah or Jafari', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const makkah = new PrayTime('Makkah')
        .location([21.4225, 39.8262])
        .timezone('Asia/Riyadh');
      makkah.getTimes(date);
      // @ts-ignore
      expect(makkah.adjusted).toBe(false);

      const jafari = new PrayTime('Jafari')
        .location([34.6401, 50.8764])
        .timezone('Asia/Tehran');
      jafari.getTimes(date);
      // @ts-ignore
      expect(jafari.adjusted).toBe(false);
    });
  });

  describe('Malaysia preset', () => {
    it('calculates prayer times using 20 deg Fajr and 18 deg Isha', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const malaysia = new PrayTime('Malaysia')
        .location([3.139, 101.6869])
        .timezone('Asia/Kuala_Lumpur')
        .getTimes(date);
      const singapore = new PrayTime('Singapore')
        .location([3.139, 101.6869])
        .timezone('Asia/Kuala_Lumpur')
        .getTimes(date);

      expect(malaysia).toEqual(singapore);
    });
  });

  describe('timestamp formats', () => {
    it('returns numeric Unix timestamps for x (ms) and X (s)', () => {
      const date: [number, number, number] = [2026, 6, 15];
      const ms = new PrayTime('MWL')
        .location([-6.2088, 106.8456])
        .format('x')
        .getTimes(date);
      const sec = new PrayTime('MWL')
        .location([-6.2088, 106.8456])
        .format('X')
        .getTimes(date);

      expect(typeof ms.fajr).toBe('number');
      expect(typeof sec.fajr).toBe('number');
      expect(Math.floor((ms.fajr as number) / 1000)).toBe(sec.fajr);
    });
  });
});
