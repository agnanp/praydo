# Proposal

## Why

Three reactive/edge-case bugs degrade Praydo's reliability across latitudes, midnight rollovers, and app startups:

1. At high latitudes with `High Latitudes = None`, `PrayTime` returns `'-----'` for Fajr/Isha. `parseTimeString` turns this into `Invalid Date`, breaking `nextPrayer` and rendering `NaN:NaN:NaN` in the countdown.
2. On the Calendar page, `now = new Date()` is captured once on mount and `columns` is a static `const`, so leaving the calendar open past midnight highlights yesterday and changing language or enabled prayers leaves headers stale.
3. Dark mode is only applied once inside `+page.svelte`'s `onMount`, so if `modeLightSwitch` hydrates from disk after mount (or during onboarding), dark mode fails to apply on startup.

## What Changes

- Update `parseTimeString` in `src/lib/utils/time.ts` to return `Date | null` (returning `null` for empty or unparseable strings such as `'-----'`), and skip `null` prayer times in `PrayerManager.nextPrayer` and `PrayerManager.checkNotifications`.
- Update `src/routes/calendar/+page.svelte` to use `manager.currentTime` in `isToday(day)` and convert `columns` to `$derived(...)`.
- Move dark-mode `data-mode` synchronization from `+page.svelte`'s `onMount` into a `$effect` in `src/routes/+layout.svelte` so it reacts to `modeLightSwitch.state.mode` hydration and changes across all routes.
- Add unit tests for `parseTimeString` (covering `24h`, `12h` AM/PM edge cases, and `'-----'`) and `PrayerManager` high-latitude invalid-time handling.

## Capabilities

### New Capabilities

- `prayer-calendar`: Monthly prayer schedule view with live today highlighting and reactive prayer columns.
- `theme-mode`: Root-level light/dark theme synchronization from persisted settings across startup hydration and all routes.

### Modified Capabilities

- `prayer-calculation`: Add handling for unparseable/unavailable high-latitude prayer times (`'-----'`) so countdowns and notifications skip them cleanly instead of producing `Invalid Date` / `NaN:NaN:NaN`.

## Impact

- `src/lib/utils/time.ts` (return type `Date | null`)
- `src/lib/utils/time.test.ts` (new unit test file)
- `src/lib/logic/PrayerManager.svelte.ts` (`parseTime`, `nextPrayer`, `checkNotifications`)
- `src/lib/logic/PrayerManager.test.ts` (high-latitude `'-----'` regression test)
- `src/routes/calendar/+page.svelte` (`isToday`, `columns`)
- `src/routes/+layout.svelte` and `src/routes/+page.svelte` (`data-mode` `$effect`)
