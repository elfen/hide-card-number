# Hide Card Number

🇬🇧 English · 🇫🇷 [Français](README.fr.md)

**Pay online in public without showing your card to everyone around you.**

On the train, in a café, at a coworking desk or on a shared screen, the person behind you can read your card number, CVV and expiry date while you type them. That's all a fraudster needs.

Hide Card Number is a lightweight browser extension that **masks your card details on screen as you type**, while the website still receives exactly what you entered.

```
Card number   4970 •••• •••• 7890
Expiry        ••/••
CVV           •••
```

## Why you'll like it

- 🛡️ **Shoulder-surfing protection**: the middle digits, the CVV and the expiry date never appear in clear on your screen.
- 👀 **You can still check your input**: the first 4 digits stay visible, and the last 4 appear once the number is complete. You can check for typos without exposing the full number.
- 🖱️ **Reveal on hover**: hover over a group of 4 digits to see it, move the mouse away and it hides again. The same works for the CVV and the expiry date.
- 🌍 **Works on checkout pages across Europe**: card fields are detected from standard browser attributes and from their labels in 30 European languages, from English, French and German to Polish, Greek, Finnish, Lithuanian and Turkish.
- 💳 **Works with embedded payment forms**, including card fields served in a frame from another domain, like Stripe or Adyen.
- 🔒 **Private by design**: the extension needs no special permissions, makes no network requests and does not collect, store or send your data. It only changes what is drawn on your screen.
- 🪶 **Tiny and auditable**: the whole extension is one readable JavaScript file of about 300 lines, with no dependencies and no build step.
- 🗣️ **Translated in 27 languages**.

## Install

### Chrome, Edge, Brave, Opera

1. [Download the latest release](https://github.com/elfen/hide-card-number/releases/latest) and unzip it, or clone this repository. Keep the folder somewhere permanent: the browser loads it from there.
2. Open `chrome://extensions` (`edge://extensions` on Edge).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder.
5. Reload any checkout page that was already open.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `manifest.json`.

Firefox removes temporary add-ons when it restarts.

### Try it without installing

Open [`test.html`](test.html) in your browser. The page loads the masking script directly and includes sample card fields in several languages.

## How it works

The extension never changes the value of a field. It makes the field's text transparent and draws a masked copy on top. The overlay does not catch clicks: you type, select and paste in the real field as usual, and the site receives the real value.

A field is treated as a card field when:

1. it has a standard `autocomplete` attribute (`cc-number`, `cc-csc`, `cc-exp`…);
2. or its label, placeholder, `name`, `id` or `aria-label` matches a card term in one of the supported languages;
3. or it contains a complete card number that passes the Luhn check.

To support a new label, add it to the `TERMS` object at the top of [`mask.js`](mask.js).

## Limitations

- The extension protects **your screen only**. For extra safety, use virtual cards, Apple Pay or Google Pay, and a privacy screen filter.
- Very unusual custom inputs, such as text drawn on a canvas or one box per digit, may not be detected.
- An ambiguous label, such as the expiry date of an ID card, can occasionally mask a field that isn't a payment card. Only the display is affected.

## Contributing

Issues and pull requests are welcome, especially:
- a checkout page where a card field isn't masked (include the page URL and the field's label);
- improvements to the translations.

## License

[MIT](LICENSE) © 2026 Matthieu ([elfen](https://github.com/elfen)). You may use, modify and redistribute this project, including commercially, as long as you keep the copyright notice and credit the author.
