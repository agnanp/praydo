# ui-framework Specification

## Purpose

Defines UI framework compatibility and functional parity when migrating Praydo's design system and interactive components to Skeleton v5.

## Requirements

### Requirement: Interactive Skeleton v5 components preserve existing behavior

The migrated `Switch`, `Tabs`, and `Toaster` components SHALL preserve all existing user interactions (autostart toggle, dark mode toggle, settings tab switching, and toast notifications) using Skeleton v5's compound component API.

#### Scenario: Switching tabs in Settings

- **WHEN** the user clicks each tab control in Settings (`location`, `calculation`, `prayer`, `alert`, `general`)
- **THEN** the corresponding tab panel renders without console or runtime errors

#### Scenario: Toggling dark mode and autostart switches

- **WHEN** the user toggles the dark mode `Switch` or autostart `Switch`
- **THEN** the persisted store updates and the UI reflects the new state immediately

#### Scenario: Toast notifications display on settings actions

- **WHEN** autostart is toggled or a location search fails
- **THEN** the Skeleton v5 `Toaster` displays the corresponding success, warning, or error toast

### Requirement: Custom Praydo theme and dark mode work under Skeleton v5

The `praydo` theme in `src/praydo.css` and `data-mode="dark"` switching SHALL continue to style cards, badges, buttons, and form controls consistently under Skeleton v5.

#### Scenario: Production build and type check succeed on Skeleton v5

- **WHEN** `pnpm check`, `pnpm test`, and `pnpm build` are executed after migration
- **THEN** all checks and builds complete with zero errors
