# Changelog

## 1.0.2 — 2026-11-30

- Extension icons (16, 32, 48 and 128 px).
- Store-ready package: `npm run build` creates the zip shared by the Chrome Web Store, Firefox Add-ons, Edge and Opera.
- New test: the packaged zip is installed in a real Firefox and checked in CI.
- Privacy policy, store listings (English, French), store images and a publishing guide.

## 1.0.1 — 2026-11-30

- Declares to Firefox that the extension collects no data (`data_collection_permissions: none`).
- Permanent Firefox add-on ID: `hide-card-number@elfen`.
- Quality and security tooling: CI with ESLint, Mozilla web-ext lint, an automated privacy check and end-to-end tests in Chromium; CodeQL scanning; Dependabot; security policy.

## 1.0.0 — 2026-11-30

First public release.

- Masks card number, CVV and expiry date on screen while typing; the value sent to the site is unchanged.
- Card number keeps its first 4 digits visible; the last 4 appear once the number is complete or the field loses focus.
- Hover a group of 4 digits to reveal it; it hides again when the pointer leaves.
- Card fields detected from `autocomplete` attributes, from labels in 30 European languages, or from a valid (Luhn) card number.
- Works inside cross-origin payment frames (Stripe, Adyen…).
- Extension name and description translated into 27 languages.
