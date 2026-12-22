# Design

## Context

See `proposal.md` for motivation. The three fixes are localized and independent:

1. `src/lib/utils/time.ts` (`parseTimeString`) and `src/lib/logic/PrayerManager.svelte.ts` (`parseTime`, `nextPrayer`, `checkNotifications`).
2. `src/routes/calendar/+page.svelte` (`isToday`, `columns`).
3. `src/routes/+layout.svelte` and `src/routes/+page.svelte` (`data-mode` synchronization).

## Goals / Non-Goals

**Goals:**

- Prevent `Invalid Date` / `NaN:NaN:NaN` when `PrayTime` outputs `'-----'` at high latitudes.
- Keep Calendar's today highlight and column headers reactive.
- Guarantee `data-mode` reflects `modeLightSwitch.state.mode` regardless of hydration timing or active route.

**Non-Goals:**

- Changing `PrayTime`'s high-latitude calculation algorithm.
- Adding a theme hydration gate to `+layout.svelte` (a reactive `$effect` is sufficient and avoids delaying first paint).

## Decisions

1. **`parseTimeString` returns `Date | null`**
   - Validate `!timeString`, `timePart.split(':').length < 2`, `Number.isNaN(hours) || Number.isNaN(minutes)`, and return `null` on invalid input.
   - In `PrayerManager.nextPrayer`, iterate `tomorrowPrayers` to find the first prayer whose `parseTime(prayer.time)` is non-null instead of assuming `tomorrowPrayers[0]` is valid.
   - In `PrayerManager.checkNotifications`, `if (!prayerDate) continue;`.
   - _Alternative considered:_ Checking `Number.isNaN(date.getTime())` at every call site. Rejected because returning `null` makes invalid times explicit in TypeScript's type system.

2. **Calendar reactivity via `manager.currentTime` and `$derived`**
   - Replace the static `const now = new Date()` reference inside `isToday(day)` with `manager.currentTime`.
   - Convert `const columns = [...]` to `const columns = $derived([...].filter(...))`.

3. **Root-level `$effect` for `data-mode`**
   - Add `$effect(() => { document.documentElement.setAttribute('data-mode', modeLightSwitch.state.mode || 'light'); })` in `src/routes/+layout.svelte` and remove the redundant `onMount` block from `src/routes/+page.svelte`.

## Risks / Trade-offs

- [Changing `parseTimeString` return type to `Date | null` affects callers] → Only `PrayerManager.svelte.ts` calls `parseTimeString` (verified via repo grep); all call sites are updated in this change.
