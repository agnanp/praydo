# Tasks

## 1. Fix Settings Reactivity & Location Search Timer

- [x] 1.1 Make reminder `options` reactive via `$derived` and store the inner rate-limit `setTimeout` in `debounceTimer` (with `onDestroy` cleanup) in `src/routes/settings/+page.svelte`, and verify with `pnpm check`.

## 2. Deduplicate Location Search & Notification Permission + Update User-Agent

- [x] 2.1 Update `GeocodeApi.ts` User-Agent to `Praydo/0.6.0`, add `searchAndSaveLocation` in `src/lib/api/location/GeocodeApi.ts`, and update `src/routes/settings/+page.svelte`, `src/lib/components/OnboardingWizard.svelte`, and `src/lib/api/location/GeocodeApi.test.ts` (`pnpm test`).
- [x] 2.2 Extract `ensureNotificationPermission` into `src/lib/utils/notification.ts` and reuse it in `src/lib/logic/PrayerManager.svelte.ts` and `src/lib/components/OnboardingWizard.svelte` (`pnpm test && pnpm check`).

## 3. Tighten Tauri Capabilities & Remove Unused Opener Plugin

- [x] 3.1 Remove `https://api.myquran.com/v2/*` and `opener:default` from `src-tauri/capabilities/default.json`, remove `@tauri-apps/plugin-opener` from `package.json`, and remove `tauri-plugin-opener` from `src-tauri/Cargo.toml` and `src-tauri/src/lib.rs` (verify with `pnpm check` and `cargo check` if available).

## 4. Remove Dead Code, Unused Imports, and `dbg!` Prints

- [x] 4.1 Remove `isSameTime` and `isSetupRequired` (and its test) from `PrayerManager.svelte.ts` / `PrayerManager.test.ts`, `isComplete` (and its assertion) from `OnboardingManager.svelte.ts` / `OnboardingManager.test.ts`, `stopSound` from `src/lib/sound/index.ts`, `PrayerDisplay` from `src/lib/logic/types.ts`, unused imports (`Home`, `Compass`, `dictionaries`) and empty `onMount` in `calendar/+page.svelte`, and `dbg!` prints in `src-tauri/src/lib.rs`, verifying with `pnpm test && pnpm check`.

## 5. Final Verification

- [x] 5.1 Run `pnpm test` and `pnpm check` to confirm all tests and checks pass cleanly.
