# Tasks

## 1. Upgrade Dependencies

- [x] 1.1 Bump `svelte` to `^5.40.0+` (latest 5.x) and upgrade `@skeletonlabs/skeleton` and `@skeletonlabs/skeleton-svelte` to `^5` in `package.json`, run `pnpm install`, and verify zero peer dependency errors.

## 2. Update CSS & Theme

- [x] 2.1 Update `src/app.css` imports/sources and `src/praydo.css` theme tokens for Skeleton v5 compatibility, and verify `pnpm build` compiles CSS cleanly.

## 3. Migrate Svelte Components to v5 Anatomy

- [x] 3.1 Migrate `Switch` in `src/lib/components/Lightswitch.svelte` and `src/routes/settings/+page.svelte` to Skeleton v5 compound anatomy and verify with `pnpm check`.
- [x] 3.2 Migrate `Tabs` and `Toaster`/`createToaster` in `src/routes/settings/+page.svelte` to Skeleton v5 compound anatomy and verify with `pnpm check`.
- [x] 3.3 Audit and update any renamed Skeleton v5 utility classes (`input-group`/`ig-*`, `preset-*`, `btn-icon`, `table-container`) across `OnboardingWizard.svelte`, `+page.svelte`, `calendar/+page.svelte`, and `settings/+page.svelte`, and verify with `pnpm check`.

## 4. Verification

- [x] 4.1 Run `pnpm test`, `pnpm check`, and `pnpm build` to confirm all tests, Svelte/TypeScript checks, and production build pass with zero errors.
