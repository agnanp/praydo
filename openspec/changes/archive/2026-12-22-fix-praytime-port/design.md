# Design

## Context

See `proposal.md` for motivation and review findings. `src/lib/praytime/index.ts` is a TypeScript port of Hamid Zarrabi-Zadeh's `praytime.js` v3.2 used by `src/lib/logic/PrayerManager.svelte.ts` and `src/lib/store/calculationSettings/index.ts`.

## Goals / Non-Goals

**Goals:**
- Fix the two runtime bugs (`sunPositionCache` ignoring longitude; `getTimes()` breaking on IANA timezone strings).
- Align behavior and types with upstream `praytime.js` (`zarrabi/praytime`), including `Malaysia` preset and numeric `'x'`/`'X'` timestamps.
- Keep Praydo's intentional extensions (`NU`, `MU`, explicit minute-based `utcOffset()` + `utcOffsetHours()`).
- Eliminate unsafe `as any` / `as unknown` casts and unused private members in `PrayTime`.

**Non-Goals:**
- Changing Praydo's `utcOffset()` minute-only convention (already tested in `src/lib/praytime/index.test.ts`).
- Refactoring `PrayerManager.svelte.ts` beyond any type adjustments needed for exported `PrayTime` types.

## Decisions

1. **Remove `sunPositionCache` entirely**
   - *Decision*: Delete `this.sunPositionCache` from `PrayTime` rather than adding `lng` to the cache key and implementing eviction.
   - *Rationale*: Upstream has no cache; computing `sunPosition()` is ~8 `Math` trig calls (<0.05 ms per `getTimes()`). Removing it eliminates both the stale-longitude bug and the unbounded memory leak with zero complexity.
   - *Alternative*: Key by `${this.utcTime}-${time}-${lng}` with LRU/clear on `location()` — rejected as unnecessary complexity for negligible gain.

2. **Branch on `typeof timezone` in `getTimes()`**
   - *Decision*: When `timezone === 'auto'`, call `this.utcOffset('auto')`. When `typeof timezone === 'string'`, call `this.timezone(timezone)` (and reset `utcOffset` to `'auto'` so a prior numeric offset does not shift the IANA timezone). When `typeof timezone === 'number'`, call `this.utcOffset((timezone + dst) * 60)`.
   - *Rationale*: Matches both the TypeScript signature/JSDoc (`'Asia/Jakarta'`) and backward-compatible numeric offsets with DST.

3. **Return `Record<string, string | number>` (or overloads) without in-place `as any` mutation**
   - *Decision*: Have `formatTimes(times: Times): FormattedTimes` return a new object instead of mutating `Times` in place, and have `formatTime()` return `number` for `'x'`/`'X'` (matching upstream). Keep `Record<string, string>` compatibility for string-format callers (or type `FormattedTimes = Record<string, string | number>` and narrow in `PrayerManager` if needed; `PrayerManager` only uses `'24h'` / `'12h'` / `'12H'`).
   - *Rationale*: Removes `as any` / `as unknown` casts and aligns `'x'`/`'X'` output with upstream `praytime.js`.

4. **Preserve `this.value(angle)` in `angleTime()` vs upstream raw `angle`**
   - *Decision*: Skip calling `angleTime()` for minute-based `maghrib`/`isha` parameters in `processTimes()` (or keep `this.value(angle)` only for numeric angles) — wait: in `processTimes()`, `maghrib` and `isha` are overwritten in `updateTimes()` when `this.isMin(...)` is true, and `adjustHighLats()` should not mark `this.adjusted = true` for minute-based offsets. Returning `times.maghrib` / `times.isha` unchanged (or skipping `adjustTime` when `isMin` is true) prevents spurious `this.adjusted = true` for `Jafari` midnight while keeping `angleTime` strictly numeric.
   - *Rationale*: Cleaner than relying on `NaN` side effects from `Math.sin('1 min')`.

5. **Expose `Malaysia` in both `PrayTime` and `calculationSettings`**
   - *Decision*: Add `Malaysia: { fajr: 20, isha: 18 }` to `PrayTime.methods` and `CalculationMethod`, and add `{ value: 'Malaysia', label: 'JAKIM, Malaysia' }` to `calculationMethods` in `src/lib/store/calculationSettings/index.ts`.

## Risks / Trade-offs

- [Callers expecting `string` from `'x'`/`'X'` format] → `PrayerManager.svelte.ts` only uses `'24h'` / `'12h'` / `'12H'`, so no app code is affected; unit tests will lock in numeric return values for `'x'`/`'X'`.
- [Type narrowing in `PrayerManager.svelte.ts`] → If `getTimes()` returns `Record<string, string | number>`, `PrayerManager` may need a narrow return type or overload for string formats. Check with `pnpm check` during implementation.
