# Design

## Context

See `proposal.md` for motivation. Praydo's Skeleton v3 footprint is limited to:

- CSS: `src/app.css` (`@import '@skeletonlabs/skeleton'`, `@import '@skeletonlabs/skeleton/optional/presets'`, `@import '@skeletonlabs/skeleton/themes/cerberus'`, `@source '../node_modules/@skeletonlabs/skeleton-svelte/dist'`) and `src/praydo.css` (`[data-theme='praydo']`).
- Components: `Switch` (`Lightswitch.svelte`, `settings/+page.svelte`), `Tabs` (`settings/+page.svelte`), and `Toaster` / `createToaster` (`settings/+page.svelte`).
- Utility classes: `card`, `badge`, `btn`, `btn-icon`, `preset-*`, `input-group`, `ig-*`, `table-container`.

## Goals / Non-Goals

**Goals:**

- Direct manual upgrade from Skeleton v3 → v5 without intermediate v4 commits.
- Zero visual or behavioral regressions across Home, Calendar, Settings, and Onboarding.
- Clean `pnpm check`, `pnpm test`, and `pnpm build`.

**Non-Goals:**

- Redesigning the UI layout or replacing the `praydo` color palette.
- Introducing new Skeleton v5 components not currently used.

## Decisions

1. **Direct manual upgrade to v5 instead of chaining v3→v4→v5 CLI migrations**
   - Only 3 Svelte components (`Switch`, `Tabs`, `Toaster`) and 2 CSS files (`app.css`, `praydo.css`) need updating.
   - _Alternative considered:_ Running `migrate skeleton-4` then `migrate skeleton-5`. Rejected because automated codemods add noise and still require manual verification of compound component anatomy.

2. **Bump `svelte` to `^5.40.0+` first**
   - Skeleton v5 requires Svelte `^5.40.0` as a peer dependency; upgrading `svelte` alongside `@skeletonlabs/skeleton@5` and `@skeletonlabs/skeleton-svelte@5` satisfies peer constraints cleanly.

## Risks / Trade-offs

- [Visual drift in `input-group` / `preset-*` or `praydo.css` tokens] → Verify all 4 views (Home, Calendar, Settings, Onboarding) in both light and dark modes in `pnpm dev` / `pnpm tauri dev` before archiving.
