# Proposal

## Why

A review of the local TypeScript port of `PrayTime` v3.2 (`src/lib/praytime/index.ts`) against the upstream `praytime.js` (`praytimes.org` and `github.com/zarrabi/praytime`) uncovered two functional bugs—a longitude-blind `sunPositionCache` that returns stale sun positions when location changes, and `getTimes()` producing `NaN`/`'-----'` when passed an IANA timezone string—along with several undocumented divergences, missing upstream `Malaysia` preset, unexported types, and dead code. Fixing all findings brings the port into clean, type-safe alignment with upstream while preserving Praydo's intentional extensions.

## What Changes

- Remove the broken, unbounded `sunPositionCache` from `PrayTime.sunPosition()` so reusing an instance across locations always computes accurate sun positions for the active longitude.
- Fix `PrayTime.getTimes()` to handle IANA timezone strings via `this.timezone(timezone)` instead of coercing them into numeric UTC offsets (which produced `NaN`).
- Add the upstream `Malaysia` (`{ fajr: 20, isha: 18 }`) calculation method to `PrayTime` (and expose it in `calculationSettings` / `calculationMethods`).
- Align `formatTime()` for `'x'` / `'X'` formats with upstream (or return typed `Record<string, string | number>` consistently) and remove unsafe `as any` / `as unknown` in-place mutation in `formatTimes()`.
- Export `PrayTime` TypeScript types (`CalculationMethod`, `HighLatitudeMethod`, `AsrMethod`, `MidnightMethod`, `RoundingMethod`, `TimeFormat`, `MethodParams`, `Settings`, `Times`).
- Remove unused private members (`labels`, `arctan`), fix the stale `utcOffset` header comment, and align `angleTime()` handling so minute-based parameters (`'1 min'`, `'90 min'`) do not spuriously trigger high-latitude adjustment flags.
- Add unit tests in `src/lib/praytime/index.test.ts` covering location changes on a reused instance, IANA timezone strings in `getTimes()`, `Malaysia` preset, and `'x'`/`'X'` formats.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prayer-calculation`: Add requirements for location-independent accuracy on reused `PrayTime` instances, IANA timezone string support in `getTimes()`, `Malaysia` preset method support, and numeric timestamp formatting (`'x'`/`'X'`).

## Impact

- `src/lib/praytime/index.ts` — core `PrayTime` class fixes, type exports, cleanup.
- `src/lib/praytime/index.test.ts` — new unit tests for all fixed behaviors.
- `src/lib/store/calculationSettings/index.ts` — add `'Malaysia'` to `CalculationSettings['method']` and `calculationMethods`, and reuse exported `CalculationMethod` type if appropriate.
- `src/lib/logic/PrayerManager.svelte.ts` — verify type compatibility with updated `PrayTime` return types.
