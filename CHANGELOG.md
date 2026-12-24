# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- EnergyFlip cloud integration: instantaneous electricity power, electricity and gas of the day and month.
- `high_power` scene trigger, `refresh_data` scene action and `energy_status` dashboard widget.
- Real fr, de and es descriptions and documentation.

### Removed

- The template demo devices and the Open-Meteo example.

[Unreleased]: https://github.com/gboulvin/gladys-energyflip/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-energyflip/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-energyflip/releases/tag/v1.1.0
