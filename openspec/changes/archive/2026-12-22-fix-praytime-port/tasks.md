# Tasks

## 1. Fix Core `PrayTime` Bugs and Divergences

- [x] 1.1 Remove `sunPositionCache` from `src/lib/praytime/index.ts` and add a unit test in `src/lib/praytime/index.test.ts` verifying that reusing a `PrayTime` instance after changing location produces identical times to a fresh instance (`pnpm test -- src/lib/praytime/index.test.ts`).
- [x] 1.2 Fix `getTimes()` in `src/lib/praytime/index.ts` to handle IANA timezone strings via `this.timezone(timezone)` (resetting `utcOffset` to `'auto'`) while preserving numeric offset + DST handling, and add unit tests covering both `'Asia/Jakarta'` and numeric offset + DST (`pnpm test -- src/lib/praytime/index.test.ts`).
- [x] 1.3 Fix `angleTime()` / `adjustHighLats()` handling for minute-based `maghrib`/`isha` parameters so `'1 min'` / `'90 min'` do not spuriously set `this.adjusted = true`, and add a regression test for `Jafari` midnight and `Makkah` preset (`pnpm test -- src/lib/praytime/index.test.ts`).

## 2. Align Presets, Formatting, and Types

- [x] 2.1 Add `Malaysia: { fajr: 20, isha: 18 }` to `PrayTime` (`src/lib/praytime/index.ts`) and `calculationSettings` (`src/lib/store/calculationSettings/index.ts`), and add a unit test verifying `Malaysia` preset output (`pnpm test -- src/lib/praytime/index.test.ts`).
- [x] 2.2 Update `formatTime()` and `formatTimes()` in `src/lib/praytime/index.ts` to return numeric Unix timestamps for `'x'` / `'X'` without in-place `as any` mutation, export all `PrayTime` types (`CalculationMethod`, `HighLatitudeMethod`, `AsrMethod`, `MidnightMethod`, `RoundingMethod`, `TimeFormat`, `MethodParams`, `Settings`, `Times`), remove unused private `labels` and `arctan`, and fix the stale `utcOffset` header comment; add unit tests for `'x'` and `'X'` numeric output (`pnpm test -- src/lib/praytime/index.test.ts`).

## 3. Integration Verification

- [x] 3.1 Verify type compatibility across callers (`src/lib/logic/PrayerManager.svelte.ts`, `src/lib/store/calculationSettings/index.ts`) and run `pnpm check` and `pnpm test` to confirm zero type errors and all tests pass.
