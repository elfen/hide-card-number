# Store listing — English

Copy each block into the matching field of the store.

## Name

```
Hide Card Number
```

## Short description

Chrome Web Store, Edge and Opera take it from the extension (`_locales/en/messages.json`, ≤ 132 characters):

```
Hides the middle digits of your card number, the CVV and the expiry date on screen while you type.
```

Firefox Add-ons summary (≤ 250 characters):

```
Pay online in public without showing your card to everyone around you. Hides the middle digits of your card number, the CVV and the expiry date on screen while you type. No permissions, no data collected.
```

## Detailed description

```
Pay online in public without showing your card to everyone around you.

On the train, in a café, at a coworking desk or on a shared screen, the person behind you can read your card number, security code and expiry date while you type them. That's all a fraudster needs.

Hide Card Number masks your card details on screen as you type, while the website still receives exactly what you entered.

★ SHOULDER-SURFING PROTECTION
The middle digits of your card number, the security code (CVV/CVC) and the expiry date never appear in clear on your screen.

★ YOU STAY IN CONTROL
The first 4 digits of your card number stay visible, and the last 4 appear once the number is complete, so you can check what you typed without exposing it.
Hover over a group of 4 digits to reveal it. Move the mouse away and it hides again.

★ WORKS WHERE YOU PAY
Card fields are recognised on checkout pages across Europe, in 30 languages, including payment forms embedded from providers such as Stripe or Adyen.

★ PRIVATE BY DESIGN
• No permissions requested
• No network requests: nothing ever leaves your browser
• No data collected, stored or shared, no analytics
• Only changes what is drawn on your screen: the values you type are never modified

★ OPEN SOURCE AND VERIFIED
The full source code is public. Every change is automatically checked: privacy rules (no network, no storage, no permissions), end-to-end tests in Chrome and Firefox, Mozilla's extension linter and GitHub CodeQL security analysis.
https://github.com/elfen/hide-card-number

Available in 27 languages.

Tip: for even more safety in public places, combine it with a virtual card or Apple Pay / Google Pay and a privacy screen filter.
```

## Category

- Chrome Web Store: **Privacy & Security** (or the closest available category, such as *Tools*)
- Firefox Add-ons: **Privacy & Security**
- Edge Add-ons: **Productivity**
- Opera add-ons: **Privacy & Security**

## Links

| Field | Value |
|---|---|
| Homepage / website | `https://github.com/elfen/hide-card-number` |
| Support | `https://github.com/elfen/hide-card-number/issues` |
| Privacy policy | `https://github.com/elfen/hide-card-number/blob/main/PRIVACY.md` |
| License (Firefox) | MIT License |

## Images

| File | Use |
|---|---|
| `icons/icon-128.png` | Store icon (128×128) |
| `store/assets/screenshot-1-en.png` | Screenshot 1 (1280×800) |
| `store/assets/screenshot-2-en.png` | Screenshot 2 (1280×800) |
| `store/assets/promo-small-440x280.png` | Chrome Web Store small promo tile (440×280) |

## Chrome Web Store — "Privacy practices" tab

**Single purpose description**

```
Hide Card Number has a single purpose: masking payment card details (card number, expiry date and security code) on screen while the user types them into web forms, to protect against people looking at the screen.
```

**Host permission justification** (the content script runs on all sites)

```
Card payment forms can appear on any website, and are often embedded in frames served by payment providers (for example Stripe or Adyen). The content script therefore runs on all pages and frames, so it can recognise card fields wherever the user pays. It only examines form field attributes and labels locally to recognise card fields, then draws a masking overlay. It never stores or transmits page content or typed values, makes no network requests and does not modify the values entered.
```

**Are you using remote code?** No, I am not using remote code.

**Data usage**: tick **none** of the data types. The extension does not collect or transmit any user data.

Then tick the three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Privacy policy URL**: `https://github.com/elfen/hide-card-number/blob/main/PRIVACY.md`

## Firefox Add-ons — extra questions

- **Do you need to submit source code?** No. The package contains the original, readable source with no build step, minification or transpilation.
- **Compatibility**: Firefox desktop. Leave *Firefox for Android* unticked until it has been tested on Android.
- **Data collection**: already declared in the manifest (`data_collection_permissions: none`).

## Notes for reviewers

Chrome, Firefox, Edge and Opera all have an optional field for this:

```
Hide Card Number masks payment card fields on screen (visual overlay only). It requests no permissions, makes no network requests and stores nothing. The source is a single readable file (mask.js), with no build step or minification.

To test: open any checkout page, or https://github.com/elfen/hide-card-number/blob/main/test.html (download it and open it locally), then type a card number such as 4970 1012 3456 7890. The page shows "4970 •••• •••• 7890" and the field keeps the real value. Hover a group of 4 digits to reveal it.

Source code and automated checks: https://github.com/elfen/hide-card-number
```
