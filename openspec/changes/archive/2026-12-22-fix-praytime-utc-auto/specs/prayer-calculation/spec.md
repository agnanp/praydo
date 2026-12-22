# Spec Delta

## ADDED Requirements

### Requirement: Automatic UTC offset preserves the active or system timezone

When `utcOffset('auto')` is called or `getTimes(date, location)` is called with the default `'auto'` timezone, the system SHALL preserve the configured or system IANA timezone instead of overwriting it with `'UTC'`.

#### Scenario: Calling getTimes with date and location preserves configured timezone

- **WHEN** a calculator instance is configured with timezone `'Asia/Jakarta'` and `getTimes(date, [-6.2088, 106.8456])` is called without a timezone argument
- **THEN** prayer times are formatted in `'Asia/Jakarta'` rather than `'UTC'`

#### Scenario: Calling utcOffset with a numeric offset still switches timezone to UTC

- **WHEN** `utcOffset(420)` is called on a calculator instance
- **THEN** the calculator applies the `+420` minute offset relative to `'UTC'`
