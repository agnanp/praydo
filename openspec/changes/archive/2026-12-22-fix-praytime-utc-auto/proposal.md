# Proposal

## Why

A post-commit audit of `fix-praytime-port` found that `PrayTime.utcOffset('auto')` unconditionally overwrites `settings.timezone` to `'UTC'`, causing `getTimes(date, location)` (where `timezone` defaults to `'auto'`) to format all prayer times in UTC instead of the active/system timezone. The audit also identified two unused methods (`utcOffsetHours`, deprecated `setMethod`) and redundant `!== undefined` checks around `isMin()`.

## What Changes

- Fix `PrayTime.utcOffset()` so passing `'auto'` does not force `timezone: 'UTC'` (only numeric offsets set `timezone: 'UTC'`; `'auto'` preserves the configured/system timezone).
- Delete unused methods `utcOffsetHours()` and deprecated `setMethod()` from `PrayTime`.
- Simplify `isMin(str?: number | string)` to accept `undefined` directly and remove the 4 redundant `!== undefined` guards in `processTimes()` and `adjustHighLats()`.
- Add unit tests in `src/lib/praytime/index.test.ts` verifying `utcOffset('auto')` and `getTimes(date, location)` preserve the active/system timezone instead of forcing UTC.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prayer-calculation`: Add requirement that `utcOffset('auto')` and `getTimes(date, location)` with default `'auto'` timezone preserve the active or system timezone instead of forcing UTC.

## Impact

- `src/lib/praytime/index.ts` — `utcOffset()`, `isMin()`, `processTimes()`, `adjustHighLats()`, and removal of `utcOffsetHours()` / `setMethod()`.
- `src/lib/praytime/index.test.ts` — new unit tests for `utcOffset('auto')` and 2-argument `getTimes(date, location)`.
