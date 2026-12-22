import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PrayerManager } from './PrayerManager.svelte';
import { selectedLocation } from '$lib/store/selectedLocation';
import { calculationSettings } from '$lib/store/calculationSettings';
import { selectedTimes } from '$lib/store/selectedTimes';
import { timeRemaining } from '$lib/store/timeRemaining';
import { selectedAlert } from '$lib/store/selectedAlert';
import { isPermissionGranted } from '@tauri-apps/plugin-notification';

// Mock all external dependencies
const mockLocation = vi.hoisted(() => ({
  state: {
    latitude: -6.2088,
    longitude: 106.8456,
    label: 'Jakarta',
    id: 'jakarta-1',
    hydrated: true,
  },
}));

const mockOnboarding = vi.hoisted(() => ({
  state: {
    completed: false,
    hydrated: true,
  },
}));

const mockCalculationSettings = vi.hoisted(() => ({
  state: {
    method: 'NU',
    fajrAngle: 20,
    dhuhrMinutes: 0,
    asrMethod: 'Standard',
    maghrib: 1,
    maghribMode: 'minutes',
    isha: 18,
    ishaMode: 'degrees',
    midnight: 'Standard',
    highLatitudes: 'NightMiddle',
  },
}));

vi.mock('$lib/store/selectedLocation', () => ({
  selectedLocation: mockLocation,
}));
vi.mock('$lib/store/calculationSettings', () => ({
  calculationSettings: mockCalculationSettings,
}));
vi.mock('$lib/store/selectedTimes', () => ({
  selectedTimes: {
    state: {
      format: '24h',
      daily: {
        fajr: true,
        sunrise: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true,
      },
    },
  },
}));
vi.mock('$lib/store/timeRemaining', () => ({
  timeRemaining: { state: { minutes: 5 } },
}));
vi.mock('$lib/store/selectedAlert', () => ({
  selectedAlert: {
    state: {
      alert: {
        fajr: true,
        sunrise: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true,
      },
    },
  },
}));
vi.mock('$lib/store/onboarding', () => ({
  onboardingState: mockOnboarding,
}));
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(() => Promise.resolve()),
}));
vi.mock('@tauri-apps/plugin-notification', () => ({
  isPermissionGranted: vi.fn(() => Promise.resolve(true)),
  requestPermission: vi.fn(() => Promise.resolve('granted')),
}));
vi.mock('$lib/sound', () => ({
  playSound: vi.fn(),
}));

describe('PrayerManager', () => {
  let manager: PrayerManager;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-28T12:00:00Z'));
    manager = new PrayerManager();
  });

  afterEach(() => {
    manager.destroy();
    vi.useRealTimers();
  });

  it('should initialize with current time', () => {
    expect(manager.currentTime).toBeInstanceOf(Date);
    expect(manager.currentTime.toISOString()).toBe('2026-02-28T12:00:00.000Z');
  });

  it('should derive formatted date correctly', () => {
    // localized string might vary by environment, let's just check if it's a non-empty string
    expect(typeof manager.formattedDate).toBe('string');
    expect(manager.formattedDate).toContain('2026');
  });

  it('should calculate prayer times for today', () => {
    const times = manager.todaysPrayerTimes;
    expect(times).toHaveProperty('fajr');
    expect(times).toHaveProperty('dhuhr');
    expect(times).toHaveProperty('maghrib');
  });

  it('should identify the next prayer correctly', () => {
    // Set time to morning
    vi.setSystemTime(new Date('2026-02-28T08:00:00Z'));
    // Re-initialize or trigger reactivity
    manager.currentTime = new Date('2026-02-28T08:00:00Z');

    const next = manager.nextPrayer;
    expect(next).not.toBeNull();
    expect(next?.isToday).toBe(true);
  });

  it('should calculate countdown string correctly', () => {
    vi.setSystemTime(new Date('2026-02-28T11:00:00Z'));
    manager.currentTime = new Date('2026-02-28T11:00:00Z');

    const countdown = manager.countdownString;
    expect(countdown).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });

  it('should generate monthly schedule', () => {
    const schedule = manager.getMonthSchedule(2026, 1); // Feb 2026
    expect(schedule).toHaveLength(28);
    expect(schedule[0]).toHaveProperty('day', 1);
    expect(schedule[0]).toHaveProperty('prayers');
  });

  it('should trigger notification at exact prayer time', async () => {
    const invokeMock = vi.mocked(await import('@tauri-apps/api/core')).invoke;

    // Find a prayer time for today
    const prayer = manager.enabledPrayers[0]; // e.g., Fajr
    const prayerTime = (manager as any).parseTime(prayer.time);

    // Set time to exactly that time
    const prev = new Date(prayerTime.getTime() - 1000);
    const current = prayerTime;
    vi.setSystemTime(current);
    manager.currentTime = new Date(current);

    // Manually trigger check
    await (manager as any).checkNotifications(prev, current);

    expect(invokeMock).toHaveBeenCalledWith(
      'send_native_notification',
      expect.objectContaining({
        payload: expect.objectContaining({
          title: expect.stringContaining(prayer.name),
        }),
      })
    );
  });

  it('should NOT miss notification if a second is skipped (ensuring robustness)', async () => {
    const invokeMock = vi.mocked(await import('@tauri-apps/api/core')).invoke;
    invokeMock.mockClear();

    const prayer = manager.enabledPrayers[0];
    const prayerTime = (manager as any).parseTime(prayer.time);

    // Simulating skip: prev is 1s before, current is 1s after
    const prev = new Date(prayerTime.getTime() - 1000);
    const current = new Date(prayerTime.getTime() + 1000);
    vi.setSystemTime(current);
    manager.currentTime = new Date(current);

    await (manager as any).checkNotifications(prev, current);

    // We now EXPECT this to have been called because target falls between prev and current
    expect(invokeMock).toHaveBeenCalledWith(
      'send_native_notification',
      expect.objectContaining({
        payload: expect.objectContaining({
          title: expect.stringContaining(prayer.name),
        }),
      })
    );
  });

  it('should reflect hydration status from store', () => {
    expect(manager.isHydrated).toBe(true);

    // When hydrated is false
    mockLocation.state.hydrated = false;
    let manager2 = new PrayerManager();
    expect(manager2.isHydrated).toBe(false);
    manager2.destroy();

    // Reset
    mockLocation.state.hydrated = true;
    manager2 = new PrayerManager();
    expect(manager2.isHydrated).toBe(true);
    manager2.destroy();
  });

  it('should preserve built-in preset Maghrib and Isha parameters', () => {
    const nuTimes = manager.todaysPrayerTimes;

    // ISNA uses 15° Isha instead of custom default 18°
    mockCalculationSettings.state.method = 'ISNA';
    const isnaManager = new PrayerManager();
    const isnaTimes = isnaManager.todaysPrayerTimes;
    isnaManager.destroy();

    // Makkah uses 90 min after Maghrib for Isha
    mockCalculationSettings.state.method = 'Makkah';
    const makkahManager = new PrayerManager();
    const makkahTimes = makkahManager.todaysPrayerTimes;
    makkahManager.destroy();

    expect(isnaTimes.isha).not.toBe(nuTimes.isha);
    expect(makkahTimes.isha).not.toBe(nuTimes.isha);

    // Custom method should apply configured maghrib/isha values
    mockCalculationSettings.state.method = 'custom';
    mockCalculationSettings.state.fajrAngle = 20;
    mockCalculationSettings.state.maghrib = 1;
    mockCalculationSettings.state.maghribMode = 'minutes';
    mockCalculationSettings.state.isha = 18;
    mockCalculationSettings.state.ishaMode = 'degrees';
    const customManager = new PrayerManager();
    const customTimes = customManager.todaysPrayerTimes;
    customManager.destroy();

    expect(customTimes.isha).toBe(nuTimes.isha);

    // Reset
    mockCalculationSettings.state.method = 'NU';
  });

  it('should suppress notifications and sound after a >60s sleep/wake gap', async () => {
    const invokeMock = vi.mocked(await import('@tauri-apps/api/core')).invoke;
    const playSoundMock = vi.mocked(await import('$lib/sound')).playSound;
    invokeMock.mockClear();
    playSoundMock.mockClear();

    const prayer = manager.enabledPrayers[0];
    const prayerTime = (manager as any).parseTime(prayer.time);

    // Simulate 4-hour sleep spanning across prayer time
    const prev = new Date(prayerTime.getTime() - 2 * 60 * 60 * 1000);
    const current = new Date(prayerTime.getTime() + 2 * 60 * 60 * 1000);
    vi.setSystemTime(current);
    manager.currentTime = new Date(current);

    await (manager as any).checkNotifications(prev, current);

    expect(invokeMock).not.toHaveBeenCalled();
    expect(playSoundMock).not.toHaveBeenCalled();
  });

  it('should skip unparseable high-latitude ----- times without NaN countdown', () => {
    const prevLat = mockLocation.state.latitude;
    const prevLon = mockLocation.state.longitude;
    const prevHighLat = mockCalculationSettings.state.highLatitudes;

    // Reykjavik in midsummer with High Latitudes = None produces '-----' for Fajr/Isha
    mockLocation.state.latitude = 64.1466;
    mockLocation.state.longitude = -21.9426;
    mockCalculationSettings.state.highLatitudes = 'None';
    vi.setSystemTime(new Date('2026-06-21T23:55:00Z'));

    const highLatManager = new PrayerManager();
    expect(highLatManager.todaysPrayerTimes.fajr).toBe('-----');
    expect(highLatManager.nextPrayer).not.toBeNull();
    expect(highLatManager.nextPrayer?.time).not.toBe('-----');
    expect(highLatManager.countdownString).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    highLatManager.destroy();

    mockLocation.state.latitude = prevLat;
    mockLocation.state.longitude = prevLon;
    mockCalculationSettings.state.highLatitudes = prevHighLat;
  });
});
