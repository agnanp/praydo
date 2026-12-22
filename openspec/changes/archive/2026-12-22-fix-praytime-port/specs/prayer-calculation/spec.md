# Spec Delta

## ADDED Requirements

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
