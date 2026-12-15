# Changelog

## [1.7.0](https://github.com/MedQuantis/design-system/compare/v1.6.0...v1.7.0) (2026-12-15)


### Features

* **kit:** paint brand slide text white and blue-grey, as on navy ([#103](https://github.com/MedQuantis/design-system/issues/103)) ([f35a86f](https://github.com/MedQuantis/design-system/commit/f35a86f1d5b750788df6d00362e5f2d2752e2f62))

## [1.6.0](https://github.com/MedQuantis/design-system/compare/v1.5.0...v1.6.0) (2026-11-15)


### Features

* **tokens:** add indigo and rose app categorical hues for rule-row parts ([#60](https://github.com/MedQuantis/design-system/issues/60)) ([3b59a42](https://github.com/MedQuantis/design-system/commit/3b59a42817cd3e2c6cc36e0f49f1ff1bd4f6ae45))

## [1.5.0](https://github.com/MedQuantis/design-system/compare/v1.4.0...v1.5.0) (2026-11-09)


### Features

* **kit:** give dark slides the deep navy brand ground ([#52](https://github.com/MedQuantis/design-system/issues/52)) ([efbf0f3](https://github.com/MedQuantis/design-system/commit/efbf0f3d780729d1f06c6261bd84bd7ca0fb5713))

## [1.4.0](https://github.com/MedQuantis/design-system/compare/v1.3.0...v1.4.0) (2026-11-08)


### Features

* **fonts:** export the woff2 files so a page can preload them ([#50](https://github.com/MedQuantis/design-system/issues/50)) ([93f6f78](https://github.com/MedQuantis/design-system/commit/93f6f785fb101c75038558b3ac122e205981a244))

## [1.3.0](https://github.com/MedQuantis/design-system/compare/v1.2.0...v1.3.0) (2026-11-03)


### Features

* **guidelines:** add the Maintainer app patterns and their sidebar and live halo tokens ([#42](https://github.com/MedQuantis/design-system/issues/42)) ([b69c2b9](https://github.com/MedQuantis/design-system/commit/b69c2b9b5e407449b7997afff5473eef3f2878ee)), closes [#38](https://github.com/MedQuantis/design-system/issues/38)
* **tokens:** add the app categorical palette and the change-type tokens ([#39](https://github.com/MedQuantis/design-system/issues/39)) ([35292d1](https://github.com/MedQuantis/design-system/commit/35292d11c4520cb269df4883213e8e00d632036e)), closes [#35](https://github.com/MedQuantis/design-system/issues/35)


### Bug Fixes

* **claude-design-system:** carry the app patterns into the brand book and show the live halo in the specimen ([#43](https://github.com/MedQuantis/design-system/issues/43)) ([477f08f](https://github.com/MedQuantis/design-system/commit/477f08f57e93a079d2ad0f7ac59794df71dbe7fc))
* **kit:** point the kit logo roles at the outlined print wordmarks ([#40](https://github.com/MedQuantis/design-system/issues/40)) ([8fdecc6](https://github.com/MedQuantis/design-system/commit/8fdecc6c4e6f8546be401d54ff3662e8f0f6ffbd)), closes [#32](https://github.com/MedQuantis/design-system/issues/32)


### Dependencies

* **icons:** the committed `icons/` build is Lucide 1.59.0 ([#28](https://github.com/MedQuantis/design-system/issues/28))
* **dev:** style-dictionary 5.7.0, postcss 8.5.30, @playwright/test 1.64.1, @axe-core/playwright 4.14.0 ([#31](https://github.com/MedQuantis/design-system/issues/31), [#26](https://github.com/MedQuantis/design-system/issues/26), [#30](https://github.com/MedQuantis/design-system/issues/30), [#29](https://github.com/MedQuantis/design-system/issues/29)); the generated outputs are unchanged
* **ci:** jdx/mise-action 5.2.3, actions/upload-artifact 7.0.2 ([#37](https://github.com/MedQuantis/design-system/issues/37), [#18](https://github.com/MedQuantis/design-system/issues/18))

## [1.2.0](https://github.com/MedQuantis/design-system/compare/v1.1.0...v1.2.0) (2026-10-17)


### Features

* **dark-theme:** add the themes tier and the dark values of ADR-0007 ([#19](https://github.com/MedQuantis/design-system/issues/19)) ([9425e5b](https://github.com/MedQuantis/design-system/commit/9425e5b0b2a79b3cb6b1eb9037384a7f7ea21dd4))
* **dark-theme:** document the dark theme in the guidelines, DESIGN.md, the Claude Design System and the skill ([#21](https://github.com/MedQuantis/design-system/issues/21)) ([504088c](https://github.com/MedQuantis/design-system/commit/504088c1444e04209b1215124da9053e8ed87c19))
* **dark-theme:** render the specimen and components in both themes ([#22](https://github.com/MedQuantis/design-system/issues/22)) ([2adc7ed](https://github.com/MedQuantis/design-system/commit/2adc7edfcab33b4075ad4e477bb31a7a0288ed27))
* **kit:** provide the dark module and the deck classification cell (contract 2.1.0) ([#23](https://github.com/MedQuantis/design-system/issues/23)) ([e11f659](https://github.com/MedQuantis/design-system/commit/e11f6595c3f9c33650b614f22582a1570a3f3963))

## [1.1.0](https://github.com/MedQuantis/design-system/compare/v1.0.1...v1.1.0) (2026-10-15)


### Features

* **design-md:** export DESIGN.md and the Claude Design System from the build ([#14](https://github.com/MedQuantis/design-system/issues/14)) ([933d7f5](https://github.com/MedQuantis/design-system/commit/933d7f5bb45de3a3906a2f852dd0f3172fbf77ce))
* **kit:** publish the core, dataviz, type, space-shape and brand kit modules with a manifest ([#11](https://github.com/MedQuantis/design-system/issues/11)) ([fa60143](https://github.com/MedQuantis/design-system/commit/fa6014364adf4a7af063208c4329703b83770e6d))
* **kit:** publish the document, slide-frame and print kit modules in the MedQuantis layout ([#13](https://github.com/MedQuantis/design-system/issues/13)) ([a9afda1](https://github.com/MedQuantis/design-system/commit/a9afda1fedaec5f889f255ea29e31ba2bfa507f4))

## [1.0.1](https://github.com/MedQuantis/design-system/compare/v1.0.0...v1.0.1) (2026-10-11)


### Bug Fixes

* **licence:** copyright banner on every shipped stylesheet and npm author ([#5](https://github.com/MedQuantis/design-system/issues/5)) ([07533ea](https://github.com/MedQuantis/design-system/commit/07533ea5baa5e3fe385364b3fdd55b48efd3b3ab))

## 1.0.0 (2026-10-10)


### Features

* **assets:** self-hosted fonts, outlined brand marks and pinned icons ([d1ef2c1](https://github.com/MedQuantis/design-system/commit/d1ef2c19bfa5ce9d9b7894f448ad1b181abeadea))
* **css:** column legend beside a ring and a slide footer row with the legal line ([dad0e5b](https://github.com/MedQuantis/design-system/commit/dad0e5b43c77c7b09e2244a649527868b56b2d0e))
* **css:** token-only component CSS for documents, slides and print ([341bf36](https://github.com/MedQuantis/design-system/commit/341bf36cf1d6bda94d7193ea3c7e613a844418a1))
* **design-system:** bootstrap tokens, CSS, brand assets, guidelines, skill and release pipeline ([60343f0](https://github.com/MedQuantis/design-system/commit/60343f0ff075a9afbed1a8450206d0451ca01607))
* **gate:** confidentiality scanner ([77fddd3](https://github.com/MedQuantis/design-system/commit/77fddd34cf97bf1f7a27dda0d1681941dee30f17))
* **lint:** local --deck-* properties hold token references only ([56bc48a](https://github.com/MedQuantis/design-system/commit/56bc48aa1167894c6890a8bd6966966c44f59422))
* **skill:** Claude skill and plugin for on-brand MedQuantis output ([db482ca](https://github.com/MedQuantis/design-system/commit/db482ca48c3086b2d2f7a71a4ef5e557befd4302))
* **specimen:** generated specimen page with Playwright, axe and PDF checks ([8245ee2](https://github.com/MedQuantis/design-system/commit/8245ee28e5c3d166b03ba7fed2ee2625da115573))
* **tokens:** generated mappings for Tailwind and the kit ([708d341](https://github.com/MedQuantis/design-system/commit/708d341684f89f6a9cf3b88586a3db2a44a3f3a1))
* **tokens:** light wordmark weight, per-use deprecation note and token-only local properties ([fb37bd1](https://github.com/MedQuantis/design-system/commit/fb37bd1aa0ab5de1855aeebb6bfe3d42c7bec631))
* **tokens:** token source and CSS output ([a27d747](https://github.com/MedQuantis/design-system/commit/a27d74760a27a3f73b9af97cd4f8d8454a8ee29c))


### Bug Fixes

* **skill:** grade eval runs on produced files and deliver a self-contained page ([930a2e1](https://github.com/MedQuantis/design-system/commit/930a2e1f92743c03dec273d8e3a561f560f5fd11))
* **skill:** link assets by the skill's absolute path instead of copying them ([4ee5005](https://github.com/MedQuantis/design-system/commit/4ee50054880dd97530ca15d486be81208b9b7bf2))
* **skill:** self-contained eval check counts for the with-skill arm only ([9b4f42f](https://github.com/MedQuantis/design-system/commit/9b4f42f7ee1f61fdc6cba44014a9b7caf71ab5c5))
* **skill:** validator checks any bundled block that differs from a shipped asset ([ea535e4](https://github.com/MedQuantis/design-system/commit/ea535e489b7f8f1bf699bfa9fa3d263eeb60165c))
* **specimen:** non-breaking space before %, per-section baselines, CI test-results upload ([07b47d3](https://github.com/MedQuantis/design-system/commit/07b47d31db42ac16f722e2938428103f7d59112d))
