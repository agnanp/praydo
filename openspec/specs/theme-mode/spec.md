# theme-mode Specification

## Purpose

Defines how the application's light and dark theme mode is synchronized from persisted settings to the document root across startup hydration and all routes.

## Requirements

### Requirement: Root layout reactively synchronizes theme mode to the document

The root layout SHALL reactively set the `data-mode` attribute on `document.documentElement` whenever `modeLightSwitch.state.mode` hydrates from disk or changes, defaulting to `'light'` if unset.

#### Scenario: Dark mode saved before startup

- **WHEN** the application starts and `modeLightSwitch` hydrates `mode: 'dark'` from disk (even after initial mount or during onboarding)
- **THEN** `document.documentElement.getAttribute('data-mode')` updates to `'dark'` automatically
