# Proposal

## Why

Two critical bugs in `PrayerManager` degrade Praydo's core reliability:

1. Selecting any preset calculation method other than `NU` (such as `MWL`, `ISNA`, `Makkah`, `Tehran`, or `Jafari`) silently overwrites that method's Maghrib and Isha parameters with the custom-method defaults (`1 min` and `18°`), producing inaccurate prayer times.
2. Waking a computer from sleep causes `checkNotifications` to treat the entire multi-hour sleep window as crossed, firing a burst of stale pre-prayer and exact-time notifications and overlapping adhan audio hours late.

## What Changes

- Restrict `maghrib` and `isha` parameter overrides in `PrayerManager.createPrayTimeInstance()` so they only apply when `calculationSettings.state.method === 'custom'`, preserving each preset method's built-in parameters.
- Guard `PrayerManager.checkNotifications(prev, current)` against large elapsed time gaps (such as system sleep/wake) by skipping notification dispatch when `current - prev` exceeds a 60-second threshold.
- Add unit tests in `PrayerManager.test.ts` covering preset method parameter preservation (e.g., `ISNA` / `Makkah` / `Tehran` vs `custom`) and sleep/wake gap suppression.

## Capabilities

### New Capabilities

- `prayer-calculation`: Configures `PrayTime` instances accurately for both preset calculation methods and custom parameter overrides.
- `prayer-notifications`: Dispatches pre-prayer and exact-time notifications reliably on normal ticks while suppressing stale bursts after system sleep/wake gaps.

### Modified Capabilities

<!-- None -->

## Impact

- `src/lib/logic/PrayerManager.svelte.ts` (`createPrayTimeInstance`, `checkNotifications`)
- `src/lib/logic/PrayerManager.test.ts` (new regression tests)
- No schema, store, Rust backend, or UI layout changes required.
