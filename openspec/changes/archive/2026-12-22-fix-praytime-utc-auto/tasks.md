# Tasks

## 1. Fix `utcOffset('auto')` and Cleanup `PrayTime`

- [x] 1.1 Update `utcOffset()` in `src/lib/praytime/index.ts` to only set `timezone: 'UTC'` when `utcOffset !== 'auto'`, and add unit tests in `src/lib/praytime/index.test.ts` verifying `getTimes(date, location)` preserves a configured timezone and numeric `utcOffset(420)` still uses `'UTC'` (`pnpm test -- src/lib/praytime/index.test.ts`).
- [x] 1.2 Remove unused `utcOffsetHours()` and deprecated `setMethod()` from `src/lib/praytime/index.ts`, update `isMin(str?: number | string)` to remove redundant `!== undefined` checks in `processTimes()` and `adjustHighLats()`, and run `pnpm check && pnpm test` to confirm zero errors and all tests pass.
