# Proposal

## Why

The remaining audit findings leave minor functional bugs, an overly broad Tauri permission, duplicated logic, and dead code in the repository:

1. Settings reminder dropdown labels (`5 minutes`, etc.) do not update when switching languages.
2. Settings location search uses an uncancellable inner `setTimeout`, allowing rapid searches to overwrite newer results with stale queries.
3. `src-tauri/capabilities/default.json` still allowlists unused `https://api.myquran.com/v2/*` and registers the unused `@tauri-apps/plugin-opener` / `tauri-plugin-opener` plugin.
4. Location geocoding and notification permission checks are duplicated across Settings, Onboarding, and `PrayerManager`, while dead code, unused imports, and `dbg!` prints clutter the codebase and `GeocodeApi.ts` sends a stale `Praydo/0.4` User-Agent.

## What Changes

- Make Settings reminder dropdown options reactive to language changes in `src/routes/settings/+page.svelte`.
- Store the inner rate-limit timer in `debounceTimer` and clear it on `onDestroy` in `src/routes/settings/+page.svelte`.
- Remove unused `https://api.myquran.com/v2/*` from `src-tauri/capabilities/default.json` and remove unused `@tauri-apps/plugin-opener` / `tauri-plugin-opener` from `package.json`, `src-tauri/Cargo.toml`, `src-tauri/src/lib.rs`, and `src-tauri/capabilities/default.json`.
- Extract shared `searchAndSaveLocation` (into `src/lib/api/location/GeocodeApi.ts`) and `ensureNotificationPermission` (into a small shared helper `src/lib/utils/notification.ts`), and update `GeocodeApi.ts` User-Agent from `Praydo/0.4` to `Praydo/0.6.0`.
- Remove dead code (`isSameTime`, `isSetupRequired`, `stopSound`, `PrayerDisplay`, `isComplete`), unused imports (`Home`, `Compass`, `dictionaries`), empty `onMount` in Calendar, and `dbg!` prints in `src-tauri/src/lib.rs`, updating affected unit tests.

## Capabilities

### New Capabilities

- `location-search`: Shared geocoding search with cancellable rate-limiting, consistent location persistence, and current User-Agent metadata.
- `settings-localization`: Reactive translation of Settings form controls when the application language changes.
- `tauri-capabilities`: Least-privilege Tauri HTTP allowlist and minimal registered plugins.

### Modified Capabilities

<!-- None -->

## Impact

- `src/routes/settings/+page.svelte`
- `src/lib/components/OnboardingWizard.svelte`
- `src/lib/api/location/GeocodeApi.ts` and `GeocodeApi.test.ts`
- `src/lib/utils/notification.ts` (new small shared helper)
- `src/lib/logic/PrayerManager.svelte.ts`, `PrayerManager.test.ts`, `OnboardingManager.svelte.ts`, `OnboardingManager.test.ts`, `types.ts`
- `src/lib/sound/index.ts`, `src/lib/components/QiblaCompass.svelte`, `src/routes/calendar/+page.svelte`
- `package.json`, `src-tauri/Cargo.toml`, `src-tauri/src/lib.rs`, `src-tauri/capabilities/default.json`
