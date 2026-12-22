# prayer-calculation Specification

## Purpose

Defines how prayer times are calculated from user-selected preset calculation methods and custom calculation parameters.

## Requirements

### Requirement: Preset calculation methods preserve built-in Maghrib and Isha parameters
When the selected calculation method is a built-in preset (any method other than `custom`), the system SHALL apply that preset's built-in Fajr, Maghrib, Isha, and Midnight parameters without overwriting them with custom-method values.

#### Scenario: Selecting ISNA preset uses ISNA Isha angle
- **WHEN** the user selects the `ISNA` calculation method while custom settings store `isha: 18` (`degrees`) and `maghrib: 1` (`minutes`)
- **THEN** prayer times are calculated using ISNA's built-in 15° Isha angle and default Maghrib rather than the stored custom values

#### Scenario: Selecting Makkah preset uses 90-minute Isha interval
- **WHEN** the user selects the `Makkah` calculation method while custom settings store `isha: 18` (`degrees`)
- **THEN** Isha is calculated as 90 minutes after Maghrib per the Makkah preset

#### Scenario: Shared adjustments still apply to preset methods
- **WHEN** the user selects a preset method and configures `dhuhrMinutes`, `asrMethod`, or `highLatitudes`
- **THEN** those shared adjustments are applied to the calculated prayer times

### Requirement: Custom calculation method applies user-configured Maghrib and Isha parameters
When the selected calculation method is `custom`, the system SHALL apply the user's configured `fajrAngle`, `maghrib` (in degrees or minutes), `isha` (in degrees or minutes), and `midnight` settings.

#### Scenario: Custom method applies Maghrib and Isha in configured units
- **WHEN** the user selects `custom` with `maghribMode: 'minutes'` (`maghrib: 2`) and `ishaMode: 'degrees'` (`isha: 17`)
- **THEN** Maghrib is calculated with a 2-minute offset and Isha is calculated using a 17° angle

### Requirement: Unparseable high-latitude prayer times are skipped safely
When a prayer time string cannot be parsed into a valid clock time (such as `'-----'` at high latitudes with `highLatitudes: 'None'`), the system SHALL treat that prayer time as unavailable rather than `Invalid Date`, skipping it in next-prayer selection, countdown calculation, and notification checks.

#### Scenario: High-latitude unavailable Fajr does not break countdown
- **WHEN** Fajr is `'-----'` and Sunrise is `'03:15'` before 03:15
- **THEN** next-prayer selection skips Fajr, selects Sunrise, and produces a valid `HH:MM:SS` countdown without `NaN`

#### Scenario: High-latitude unavailable tomorrow Fajr falls back to next valid tomorrow prayer
- **WHEN** all of today's prayers have passed, tomorrow's Fajr is `'-----'`, and tomorrow's Sunrise is `'03:15'`
- **THEN** next-prayer selection skips tomorrow's Fajr and selects tomorrow's Sunrise with a valid countdown
