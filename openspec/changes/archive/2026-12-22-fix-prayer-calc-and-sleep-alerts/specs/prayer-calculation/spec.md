# Spec Delta

## Purpose

Defines how prayer times are calculated from user-selected preset calculation methods and custom calculation parameters.

## ADDED Requirements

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
