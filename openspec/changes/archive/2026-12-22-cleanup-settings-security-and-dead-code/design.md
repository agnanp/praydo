# Design

## Context

See `proposal.md` for motivation. This change addresses the remaining audit items (#6, #7, #8, #10, #11, #12, #13) in one clean sweep.

## Goals / Non-Goals

**Goals:**

- Fix Settings reminder dropdown reactivity and location search timer cancellation.
- Tighten Tauri capabilities and remove the unused `opener` plugin.
- Deduplicate location search and notification permission helpers.
- Remove verified dead code, unused imports, and `dbg!` prints.
- Update `GeocodeApi.ts` User-Agent to `Praydo/0.6.0`.

**Non-Goals:**

- Changing the Settings or Onboarding UI layout or adding new translation keys.
- Rewriting `PrayTime` or refactoring unrelated modules.

## Decisions

1. **Reactive reminder options in Settings**
   - Convert `options` in `src/routes/settings/+page.svelte` to `$derived([...])` (keeping the same 5–30 minute values).

2. **Cancellable rate-limit timer in Settings**
   - In `debounceSearch`, assign the inner `setTimeout` back to `debounceTimer` so any subsequent `clearTimeout(debounceTimer)` cancels both the debounce and rate-limit waits, and clear `debounceTimer` in `onDestroy`.

3. **Shared helpers for geocoding and notification permission**
   - Add `searchAndSaveLocation(query: string)` in `src/lib/api/location/GeocodeApi.ts` that calls `geocode(query)`, updates `selectedLocation.state` when a result is found, and returns `{ found: boolean; label?: string; error?: unknown }`. Both `settings/+page.svelte` and `OnboardingWizard.svelte` call it and keep their own UI feedback (toaster vs inline error).
   - Add `ensureNotificationPermission()` in `src/lib/utils/notification.ts` and reuse it in `PrayerManager.svelte.ts` and `OnboardingWizard.svelte`.

4. **Dead code & unused plugin removal**
   - Delete `isSameTime` and `isSetupRequired` (and its test) from `PrayerManager`, `isComplete` (and its assertion) from `OnboardingManager`, `stopSound` from `sound/index.ts`, `PrayerDisplay` from `types.ts`, unused imports (`Home`, `Compass`, `dictionaries`), empty `onMount` in `calendar/+page.svelte`, and `dbg!` calls in `src-tauri/src/lib.rs`.
   - Remove `@tauri-apps/plugin-opener` from `package.json`, `tauri-plugin-opener` from `src-tauri/Cargo.toml` and `src-tauri/src/lib.rs`, and `opener:default` + `https://api.myquran.com/v2/*` from `src-tauri/capabilities/default.json`.

## Risks / Trade-offs

- [Removing `tauri-plugin-opener` from `Cargo.toml` requires Cargo/Tauri verification] → Run `cargo check` (if toolchain available) and `pnpm test` + `pnpm check` to verify.
