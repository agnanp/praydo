# Spec Delta

## ADDED Requirements

### Requirement: Unparseable high-latitude prayer times are skipped safely

When a prayer time string cannot be parsed into a valid clock time (such as `'-----'` at high latitudes with `highLatitudes: 'None'`), the system SHALL treat that prayer time as unavailable rather than `Invalid Date`, skipping it in next-prayer selection, countdown calculation, and notification checks.

#### Scenario: High-latitude unavailable Fajr does not break countdown

- **WHEN** Fajr is `'-----'` and Sunrise is `'03:15'` before 03:15
- **THEN** next-prayer selection skips Fajr, selects Sunrise, and produces a valid `HH:MM:SS` countdown without `NaN`

#### Scenario: High-latitude unavailable tomorrow Fajr falls back to next valid tomorrow prayer

- **WHEN** all of today's prayers have passed, tomorrow's Fajr is `'-----'`, and tomorrow's Sunrise is `'03:15'`
- **THEN** next-prayer selection skips tomorrow's Fajr and selects tomorrow's Sunrise with a valid countdown
