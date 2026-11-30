import { test, expect, chromium } from '@playwright/test';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expectShown } from './helpers.js';

// Charge l'extension comme un utilisateur (dossier non empaqueté contenant
// uniquement les fichiers publiés) dans un Chromium au profil vierge.
test('works as an installed extension, inside a cross-origin payment frame', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hide-card-number-'));
  for (const f of ['manifest.json', 'mask.js', '_locales', 'icons']) cpSync(f, join(dir, f), { recursive: true });

  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`],
  });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:8123/tests/fixtures/shop.html');
    const frame = page.frameLocator('iframe');

    await frame.locator('#num').pressSequentially('5555 5555 5555 4444');
    await frame.locator('#cvc').pressSequentially('321');
    await frame.locator('#name').pressSequentially('Jane Doe');

    await expectShown(frame.locator('#num'), '5555 •••• •••• 4444');
    await expectShown(frame.locator('#cvc'), '•••');
    await expectShown(frame.locator('#name'), null);
    await expect(frame.locator('#num')).toHaveValue('5555 5555 5555 4444');
  } finally {
    await context.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
