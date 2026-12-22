# prayer-notifications Specification

## Purpose

Defines when pre-prayer reminders and exact-time prayer notifications are dispatched, including resilience across timer jitter and system sleep/wake cycles.

## Requirements

### Requirement: Notifications suppress stale bursts after large clock gaps

When the elapsed time between consecutive notification checks exceeds 60 seconds (such as after system sleep/wake or hibernation), the system SHALL skip dispatching notifications and audio alerts for the elapsed gap.

#### Scenario: Laptop wakes after sleeping through multiple prayers

- **WHEN** the previous check timestamp is 4 hours before the current timestamp and two prayer times occurred during that window
- **THEN** no pre-prayer reminders, exact-time notifications, or adhan audio alerts are dispatched for the missed prayers

#### Scenario: Short timer jitter still triggers notifications

- **WHEN** the previous check timestamp is 2 seconds before the current timestamp and a prayer time falls within that 2-second window
- **THEN** the exact-time notification and audio alert are dispatched normally
