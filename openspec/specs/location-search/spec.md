# location-search Specification

## Purpose

Defines location geocoding search behavior, cancellable rate-limiting, consistent location persistence across Settings and Onboarding, and Nominatim User-Agent metadata.

## Requirements

### Requirement: Rapid location searches cancel pending delayed requests

When a user submits a new location search while a previous debounced or rate-limited search timer is pending, the system SHALL cancel the pending timer so only the latest query executes.

#### Scenario: Second search submitted within 1-second rate-limit window

- **WHEN** the user submits query "Jakarta" and 200ms later submits query "Bandung"
- **THEN** the pending timer for "Jakarta" is cancelled and only "Bandung" is fetched and saved

#### Scenario: Pending search timer is cleared on unmount

- **WHEN** the user leaves the Settings page while a search timer is pending
- **THEN** the timer is cancelled and no network request fires after unmount

### Requirement: Geocoding requests identify the current application version

Geocoding requests to Nominatim SHALL include a `User-Agent` header reflecting the current application version (`Praydo/0.6.0`).

#### Scenario: Nominatim request header

- **WHEN** a location geocoding request is sent
- **THEN** the `User-Agent` header begins with `Praydo/0.6.0`
