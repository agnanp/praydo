# Tasks

## 1. Preserve Preset Calculation Parameters

- [x] 1.1 Move `maghrib` and `isha` adjustments inside the `calculationSettings.state.method === 'custom'` branch in `src/lib/logic/PrayerManager.svelte.ts` (`createPrayTimeInstance`) and verify preset methods (`ISNA`, `Makkah`) and `custom` method produce expected times via unit tests in `src/lib/logic/PrayerManager.test.ts` (`pnpm test`).

## 2. Suppress Stale Notifications After Sleep/Wake

- [x] 2.1 Add a `MAX_NOTIFICATION_GAP_MS = 60_000` guard at the top of `checkNotifications(prev, current)` in `src/lib/logic/PrayerManager.svelte.ts` so elapsed gaps over 60 seconds return early without invoking notifications or `playSound`, and verify with unit tests in `src/lib/logic/PrayerManager.test.ts` covering both >60s sleep gaps and normal 2s jitter (`pnpm test`).

## 3. Final Verification

- [x] 3.1 Run `pnpm test` and `pnpm check` to confirm all unit tests and Svelte/TypeScript checks pass with no regressions.
