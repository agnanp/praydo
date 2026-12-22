# prayer-calendar Specification

## Purpose

Defines the monthly prayer schedule calendar's live date highlighting and reactive column visibility and localization.

## Requirements

### Requirement: Calendar highlights today using live application time

The calendar view SHALL determine whether a displayed day is today using the live reactive clock (`PrayerManager.currentTime`) rather than a static timestamp captured on page mount.

#### Scenario: Calendar remains open past midnight

- **WHEN** the calendar page stays open as the system clock crosses midnight into the next day
- **THEN** the today highlight moves to the new current day without requiring a page reload

### Requirement: Calendar columns react to prayer visibility and language changes

The calendar table columns SHALL derive reactively from `selectedTimes.state.daily` and the active i18n language.

#### Scenario: Language or enabled prayers change

- **WHEN** the user changes the application language or toggles enabled prayers
- **THEN** the calendar column headers and visible prayer columns reflect the updated settings immediately
