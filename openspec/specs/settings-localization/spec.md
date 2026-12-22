# settings-localization Specification

## Purpose

Defines reactive localization behavior for Settings controls when the user switches the application language.

## Requirements

### Requirement: Reminder dropdown labels update immediately on language change

The reminder lead-time dropdown options in Settings SHALL derive their labels reactively from the active language so switching languages updates every option immediately.

#### Scenario: Switching language from English to Indonesian

- **WHEN** the user changes the language in Settings from `en` to `id` and views the Alert tab
- **THEN** the reminder options display the Indonesian unit label without requiring a page reload
