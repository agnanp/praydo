# Design

## Context

See `proposal.md` for motivation. Both fixes live in `src/lib/logic/PrayerManager.svelte.ts`:

- `createPrayTimeInstance()` constructs a `PrayTime` instance and passes an `adjustments` object to `pt.adjust(adjustments)`. Currently, `maghrib` and `isha` are always included in `adjustments`, overwriting preset method definitions in `PrayTime`.
- The 1-second `setInterval` loop calls `checkNotifications(this.lastCheckedTime, now)`. `wasTimeCrossed(prev, current, target)` returns `true` for any target in `(prev, current]`, with no upper bound on `current - prev`.

## Goals / Non-Goals

**Goals:**

- Ensure preset calculation methods keep their built-in `fajr`, `maghrib`, `isha`, and `midnight` parameters.
- Ensure waking from sleep/hibernation never fires stale notifications or overlapping adhan audio.
- Cover both behaviors with deterministic Vitest unit tests.

**Non-Goals:**

- Changing the Settings UI or `calculationSettings` store schema.
- Adding a "missed prayer summary" notification after sleep/wake.

## Decisions

1. **Scope `maghrib` and `isha` to `method === 'custom'` only**
   - Move `maghrib` and `isha` inside `if (calculationSettings.state.method === 'custom')` in `createPrayTimeInstance()`.
   - _Alternative considered:_ Syncing preset defaults into `calculationSettings.state` whenever the method changes. Rejected because it mutates user-configured custom values and duplicates `PrayTime`'s method table.

2. **60-second max gap threshold in `checkNotifications`**
   - Add a `MAX_NOTIFICATION_GAP_MS = 60_000` constant and return early at the start of `checkNotifications(prev, current)` when `current.getTime() - prev.getTime() > MAX_NOTIFICATION_GAP_MS`.
   - _Alternative considered:_ Clamping `prev` to `current - 60_000`. Rejected because if the user wakes 30 seconds after a prayer, firing a late alert on wake is less predictable than skipping any >60s sleep gap cleanly, while normal 1-second ticks (and brief UI stalls up to 60s) still fire.

## Risks / Trade-offs

- [Brief CPU freeze >60s skips a notification] → Acceptable trade-off on a desktop app; normal jitter is 1–5 seconds, well below 60 seconds.
