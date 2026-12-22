# Design

## Context

See `proposal.md` for motivation. `src/lib/praytime/index.ts` inherited an upstream quirk where `utcOffset(utcOffset = 'auto')` always runs `this.set({ timezone: 'UTC' })` before `this.set({ utcOffset })`.

## Goals / Non-Goals

**Goals:**
- Ensure `utcOffset('auto')` never overwrites `settings.timezone` with `'UTC'`.
- Remove dead methods (`utcOffsetHours`, `setMethod`) and redundant `undefined` checks around `isMin()`.

**Non-Goals:**
- Changing numeric `utcOffset(minutes)` behavior (must still set `timezone: 'UTC'` so `toLocaleTimeString` does not double-apply the local timezone offset).

## Decisions

1. **Conditional `timezone: 'UTC'` in `utcOffset()`**
   - *Decision*: In `utcOffset(utcOffset: number | 'auto' = 'auto')`, only call `this.set({ timezone: 'UTC' })` when `utcOffset !== 'auto'`.
   - *Rationale*: Preserves any timezone set via `.timezone(...)` or the default system timezone from the constructor, while keeping numeric offsets anchored to UTC.

2. **Delete `utcOffsetHours` and `setMethod`**
   - *Decision*: Remove both methods from `PrayTime` (`git grep` confirmed zero callers across `src/`).

3. **Accept `undefined` in `isMin()`**
   - *Decision*: Change signature to `private isMin(str?: number | string): boolean` and replace `params.X !== undefined && this.isMin(params.X)` with `this.isMin(params.X)`.

## Risks / Trade-offs

- [Resetting from numeric `utcOffset(420)` back to `utcOffset('auto')`] → Because `utcOffset(420)` set `timezone: 'UTC'`, calling `utcOffset('auto')` afterwards leaves `timezone` as `'UTC'` unless the caller also calls `.timezone(...)`. Acceptable and explicit; no hidden state needed.
