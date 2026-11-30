# Security Policy

Hide Card Number handles a sensitive moment, typing payment card details, so security reports are taken seriously.

## Design guarantees

These guarantees are checked automatically on every commit by [`scripts/check-privacy.js`](scripts/check-privacy.js). The build fails if any of them is broken.

- **No permissions**: the manifest requests no permissions, host permissions or background script.
- **No network access**: the code contains no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or external URL.
- **No storage**: nothing is written to cookies, `localStorage`, `IndexedDB` or extension storage.
- **No dynamic code**: no `eval`, no `new Function`, no injected HTML, and no remote code.
- **No data collection**: declared to Firefox as `data_collection_permissions: none`.
- **Values are never modified**: the extension only changes how fields are drawn on screen.

The code is also scanned by [CodeQL](https://codeql.github.com/) on every push and every week.

## Supported versions

Only the [latest release](https://github.com/elfen/hide-card-number/releases/latest) receives security fixes.

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Report it privately through [GitHub's private vulnerability reporting](https://github.com/elfen/hide-card-number/security/advisories/new). Include the browser and version, the page or form involved, and the steps to reproduce.

You can expect an acknowledgement within 7 days. Once a fix is released, the issue will be disclosed in a security advisory, crediting you if you wish.

Examples of relevant reports:
- card digits visible on screen when they should be masked;
- any way the extension could leak, store or alter what you type;
- a way for a web page to abuse the extension.
