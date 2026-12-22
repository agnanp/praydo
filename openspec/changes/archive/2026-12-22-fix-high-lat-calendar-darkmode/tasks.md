# Tasks

## 1. Handle Unparseable High-Latitude Prayer Times

- [x] 1.1 Update `parseTimeString` in `src/lib/utils/time.ts` to return `Date | null` (returning `null` for empty or unparseable strings like `'-----'`) and add unit tests in `src/lib/utils/time.test.ts` covering `24h`, `12h` AM/PM noon/midnight, and invalid strings (`pnpm test`).
- [x] 1.2 Update `parseTime`, `nextPrayer`, and `checkNotifications` in `src/lib/logic/PrayerManager.svelte.ts` to handle `null` prayer times (skipping invalid prayers for today and tomorrow) and add a high-latitude `'-----'` regression test in `src/lib/logic/PrayerManager.test.ts` (`pnpm test`).

## 2. Make Calendar Today Highlight and Columns Reactive

- [x] 2.1 Update `src/routes/calendar/+page.svelte` to use `manager.currentTime` in `isToday(day)` and wrap `columns` in `$derived(...)`, and verify with `pnpm check`.

## 3. Sync Dark Mode Reactively in Root Layout

- [x] 3.1 Move `document.documentElement.setAttribute('data-mode', modeLightSwitch.state.mode || 'light')` into a `$effect` in `src/routes/+layout.svelte`, remove the `onMount` theme setup from `src/routes/+page.svelte`, and verify with `pnpm check`.

## 4. Final Verification

- [x] 4.1 Run `pnpm test` and `pnpm check` to confirm all unit tests and Svelte/TypeScript checks pass with no regressions.
