# Changelog

All notable changes to this project will be documented in this file.

# [1.3.0](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.2.4...v1.3.0) (2026-12-23)

### Features

* **tempo:** measure on press and keep the result visible between tracks ([#3](https://github.com/ryan-voitiskis/bpm-tap/issues/3)) ([2bc2beb](https://github.com/ryan-voitiskis/bpm-tap/commit/2bc2beb84f1d482f601308164af50aa019c087bd))

## [1.2.4](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.2.3...v1.2.4) (2026-08-01)


### Bug Fixes

* stabilize long tap tempo sessions ([#2](https://github.com/ryan-voitiskis/bpm-tap/issues/2)) ([1f33034](https://github.com/ryan-voitiskis/bpm-tap/commit/1f3303460b5d4f7e5974c54f68a3c25b5e72332f))

## [1.2.3](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.2.2...v1.2.3) (2026-07-19)


### Bug Fixes

* harden tap reset and streamline tooling ([3a110dd](https://github.com/ryan-voitiskis/bpm-tap/commit/3a110dda204829d45e6cf3d6c5421768e3f85137))

## [1.2.2](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.2.1...v1.2.2) (2026-07-19)


### Bug Fixes

* **deps:** release Vue 3.6 RC upgrade ([98469d4](https://github.com/ryan-voitiskis/bpm-tap/commit/98469d4548195be70a343e66430d616bfff92d5b))

## [1.2.1](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.2.0...v1.2.1) (2026-07-13)


### Bug Fixes

* keep spacebar tapping after locking tempo ([251f778](https://github.com/ryan-voitiskis/bpm-tap/commit/251f77857159024066fb03c4c707573d5a8e8edf))

# [1.2.0](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.1.0...v1.2.0) (2026-07-13)


### Features

* enhance tap tempo experience ([9a55728](https://github.com/ryan-voitiskis/bpm-tap/commit/9a55728f420c5083521e8a33002cd468354e64ad))

# [1.1.0](https://github.com/ryan-voitiskis/bpm-tap/compare/v1.0.0...v1.1.0) (2026-02-24)


### Bug Fixes

* **ci:** run release job on node 22.14.0 ([8168008](https://github.com/ryan-voitiskis/bpm-tap/commit/8168008a2b23dadffc3d0cdfa2567904490020aa))
* make lock button clickable by disabling pointer events on overlay ([cbf9f7e](https://github.com/ryan-voitiskis/bpm-tap/commit/cbf9f7e930594aad3f0be716813bbd72b7c1aa68))
* update js-yaml to patch prototype pollution ([323dcc5](https://github.com/ryan-voitiskis/bpm-tap/commit/323dcc50d86da56ae5643fdc4470b6cd4dd2b600))


### Features

* add spacebar keyboard support for tapping ([63eeae9](https://github.com/ryan-voitiskis/bpm-tap/commit/63eeae9e67926436d1eefba68f1b6cb3437087dc))

# 1.0.0 (2025-08-08)


### Bug Fixes

* **build:** resolve vite-plugin-pwa compatibility and workflow issues ([d7fb46b](https://github.com/ryan-voitiskis/bpm-tap/commit/d7fb46b0ba4825a1b0d6b86ac8097884023c5d66))
* **ci:** add write permissions for semantic-release ([5500f36](https://github.com/ryan-voitiskis/bpm-tap/commit/5500f36e3f873e7093d6dcc4e383d0eace09fc5a))
* PWA issues in lighthouse ([cf30108](https://github.com/ryan-voitiskis/bpm-tap/commit/cf30108b3c8908da2b8216d71c13df8d13537c97))


### Features

* #tap_button active styling ([556861a](https://github.com/ryan-voitiskis/bpm-tap/commit/556861a66a33a8c5bf6d4ea3718b9ddd388a5766))
* setup semantic-release with automated CI/CD ([bf991a5](https://github.com/ryan-voitiskis/bpm-tap/commit/bf991a523edb1b720cae68f8c7cf0af07b817670))


### BREAKING CHANGES

* This commit establishes the foundation for automated releases
