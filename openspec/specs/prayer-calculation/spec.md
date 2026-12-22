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

### Requirement: Location changes on a reused calculator instance recompute sun positions

When a prayer time calculator instance is updated with a new location (latitude or longitude) and queried for the same date, the system SHALL compute sun positions using the updated coordinates without returning stale cached values from a previous location.

#### Scenario: Changing longitude on the same date produces updated prayer times

- **WHEN** a calculator instance computes prayer times for Jakarta (`[-6.2088, 106.8456]`) on a given date, and then its location is changed to New York (`[40.7128, -74.006]`) for the same date
- **THEN** the returned prayer times match a fresh calculator instance initialized directly with New York's coordinates

### Requirement: Timezone strings are supported in getTimes

When `getTimes()` is called with a location and an IANA timezone string (such as `'Asia/Jakarta'` or `'America/New_York'`), the system SHALL apply that timezone to the formatted output instead of coercing it into a numeric UTC offset.

#### Scenario: Calling getTimes with an IANA timezone string returns valid formatted times

- **WHEN** `getTimes(date, [-6.2088, 106.8456], 'Asia/Jakarta')` is called
- **THEN** all prayer times are formatted in `Asia/Jakarta` local time and none are `'-----'`

#### Scenario: Calling getTimes with a numeric UTC offset and DST still works

- **WHEN** `getTimes(date, [40.7128, -74.006], -5, 1)` is called
- **THEN** prayer times are formatted using a UTC offset of `-4` hours (`-240` minutes)

### Requirement: Malaysia (JAKIM) calculation method is supported

The system SHALL support the `Malaysia` calculation method (`fajr: 20°`, `isha: 18°`) as a built-in preset matching upstream `zarrabi/praytime`.

#### Scenario: Selecting Malaysia preset calculates prayer times with 20° Fajr and 18° Isha

- **WHEN** the calculator is configured with method `'Malaysia'`
- **THEN** prayer times are computed using Fajr angle `20°` and Isha angle `18°`

### Requirement: Timestamp formats return numeric Unix timestamps

When the output format is `'x'` (milliseconds) or `'X'` (seconds), the system SHALL return numeric Unix timestamps matching upstream `praytime.js`.

#### Scenario: Format 'x' returns Unix timestamp in milliseconds as a number

- **WHEN** the calculator format is set to `'x'` and prayer times are computed
- **THEN** each valid prayer time value is a `number` representing Unix epoch milliseconds

#### Scenario: Format 'X' returns Unix timestamp in seconds as a number

- **WHEN** the calculator format is set to `'X'` and prayer times are computed
- **THEN** each valid prayer time value is a `number` representing Unix epoch seconds

### Requirement: Automatic UTC offset preserves the active or system timezone

When `utcOffset('auto')` is called or `getTimes(date, location)` is called with the default `'auto'` timezone, the system SHALL preserve the configured or system IANA timezone instead of overwriting it with `'UTC'`.

#### Scenario: Calling getTimes with date and location preserves configured timezone

- **WHEN** a calculator instance is configured with timezone `'Asia/Jakarta'` and `getTimes(date, [-6.2088, 106.8456])` is called without a timezone argument
- **THEN** prayer times are formatted in `'Asia/Jakarta'` rather than `'UTC'`

#### Scenario: Calling utcOffset with a numeric offset still switches timezone to UTC

- **WHEN** `utcOffset(420)` is called on a calculator instance
- **THEN** the calculator applies the `+420` minute offset relative to `'UTC'`
