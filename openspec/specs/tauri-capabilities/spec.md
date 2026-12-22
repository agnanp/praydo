# tauri-capabilities Specification

## Purpose

Defines least-privilege Tauri capability permissions and minimal plugin registration for the desktop application.

## Requirements

### Requirement: HTTP capability allowlists only actively used external origins

The Tauri HTTP capability SHALL only allowlist external origins actively requested by the application (`https://nominatim.openstreetmap.org/*`) and SHALL NOT include unused third-party domains.

#### Scenario: Unused myquran origin removed

- **WHEN** inspecting `src-tauri/capabilities/default.json`
- **THEN** `https://api.myquran.com/v2/*` is not present in the `http:default` allowlist

### Requirement: Unused Tauri opener plugin is not registered

The application SHALL NOT ship or register `@tauri-apps/plugin-opener` / `tauri-plugin-opener` while no frontend code invokes it.

#### Scenario: Opener plugin removed from manifests and capabilities

- **WHEN** inspecting `package.json`, `src-tauri/Cargo.toml`, `src-tauri/src/lib.rs`, and `src-tauri/capabilities/default.json`
- **THEN** no `opener` dependency, plugin initialization, or `opener:default` permission is present
