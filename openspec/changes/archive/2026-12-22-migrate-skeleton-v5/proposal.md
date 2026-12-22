# Proposal

## Why

Praydo currently runs Skeleton UI v3 (`@skeletonlabs/skeleton@^3.1.5` and `@skeletonlabs/skeleton-svelte@^1.3.0`), which is two major versions behind Skeleton v5. Because Praydo only uses three Skeleton Svelte components (`Switch`, `Tabs`, `Toaster`), migrating directly from v3 to v5 is small, low-risk, and keeps the UI stack aligned with current Svelte 5 (`^5.40.0+`) and Tailwind v4 releases.

## What Changes

- **BREAKING (internal UI dependencies):** Upgrade `svelte` to `^5.40.0+` (Skeleton v5 peer requirement) and upgrade `@skeletonlabs/skeleton` and `@skeletonlabs/skeleton-svelte` from v3/v1 directly to v5 (`^5`).
- Update `src/app.css` imports and `src/praydo.css` theme tokens to match Skeleton v5's CSS entrypoints and theme format.
- Rewrite the three `@skeletonlabs/skeleton-svelte` component usages (`Switch`, `Tabs`, `Toaster`/`createToaster`) to Skeleton v5's compound component anatomy across `Lightswitch.svelte` and `src/routes/settings/+page.svelte`.
- Update any renamed Skeleton v5 utility classes (such as `input-group`/`ig-*` or `preset-*` classes) across `OnboardingWizard.svelte`, `+page.svelte`, `calendar/+page.svelte`, and `settings/+page.svelte`.

## Capabilities

### New Capabilities

- `ui-framework`: Defines Skeleton v5 component anatomy, theme token compatibility, and light/dark mode parity across all views.

### Modified Capabilities

<!-- None -->

## Impact

- `package.json`, `pnpm-lock.yaml`
- `src/app.css`, `src/praydo.css`
- `src/lib/components/Lightswitch.svelte`
- `src/lib/components/OnboardingWizard.svelte`
- `src/routes/+page.svelte`
- `src/routes/calendar/+page.svelte`
- `src/routes/settings/+page.svelte`
