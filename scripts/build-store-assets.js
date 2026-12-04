// Génère les icônes de l'extension et les visuels des stores :
//   icons/icon-{16,32,48,128}.png
//   store/assets/screenshot-{1,2}-{en,fr}.png   (1280×800)
//   store/assets/promo-small-440x280.png
// Les captures sont faites avec la vraie extension chargée dans Chromium.
// Usage : npm run build:assets
import { chromium } from '@playwright/test';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = 'store/assets';
mkdirSync(OUT, { recursive: true });
mkdirSync('icons', { recursive: true });

const dataUrl = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const ICON_SVG = dataUrl('store/src/icon.svg', 'image/svg+xml');

const TEXT = {
  en: {
    name: 'Jane Doe',
    shots: [
      { title: 'Your card number stays private',
        subtitle: 'Middle digits, expiry date and CVV are masked on screen as you type. The site still receives the real values.' },
      { title: 'Hover to check a group of 4 digits',
        subtitle: 'Move the mouse away and it hides again. Check for typos without showing your card to the people around you.' },
    ],
    tags: ['No permissions', 'No data collected', 'Open source', '27 languages'],
  },
  fr: {
    name: 'Camille Martin',
    shots: [
      { title: 'Votre numéro de carte reste privé',
        subtitle: 'Chiffres du milieu, date d’expiration et cryptogramme sont masqués à l’écran pendant la saisie. Le site reçoit les vraies valeurs.' },
      { title: 'Survolez un bloc de 4 chiffres pour le vérifier',
        subtitle: 'Éloignez la souris et il se masque à nouveau. Relisez votre saisie sans montrer votre carte à vos voisins.' },
    ],
    tags: ['Aucune permission', 'Aucune donnée collectée', 'Open source', '27 langues'],
  },
};
// Numéro fictif (ne passe pas le contrôle de Luhn : aucune vraie carte).
const CARD = { num: '4970 1012 3456 7890', exp: '09/28', cvc: '417' };

const browser = await chromium.launch();

// --- Icônes ----------------------------------------------------------------
// 128 px : motif de 96 px avec 16 px de marge transparente (recommandation Chrome).
{
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const size of [16, 32, 48, 128]) {
    const pad = size === 128 ? 16 : 0;
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0;background:transparent"><img src="${ICON_SVG}"
      style="display:block;margin:${pad}px;width:${size - 2 * pad}px;height:${size - 2 * pad}px"></body>`);
    await page.screenshot({ path: `icons/icon-${size}.png`, omitBackground: true });
  }
  await page.close();
}

// --- Captures brutes avec l'extension installée ------------------------------
const extDir = mkdtempSync(join(tmpdir(), 'hide-card-number-'));
for (const f of ['manifest.json', 'mask.js', '_locales', 'icons']) cpSync(f, join(extDir, f), { recursive: true });

const ctx = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  viewport: { width: 1120, height: 540 },
  deviceScaleFactor: 2,
  args: [`--disable-extensions-except=${extDir}`, `--load-extension=${extDir}`],
});
const raw = {};
try {
  const page = await ctx.newPage();
  await page.route('http://checkout.example/**', (r) => r.fulfill({ path: 'store/src/demo-checkout.html' }));

  const overlayText = () => page.locator('#num').evaluate((input) => {
    const b = input.getBoundingClientRect();
    const o = [...document.querySelectorAll('div[aria-hidden="true"]')]
      .find((d) => Math.abs(parseFloat(d.style.left) - b.left) < 1 && Math.abs(parseFloat(d.style.top) - b.top) < 1);
    return o?.textContent ?? null;
  });
  const waitFor = async (text) => {
    for (let i = 0; i < 50 && (await overlayText()) !== text; i++) await page.waitForTimeout(50);
    if ((await overlayText()) !== text) throw new Error(`affichage attendu « ${text} », obtenu « ${await overlayText()} »`);
  };

  for (const lang of Object.keys(TEXT)) {
    await page.goto(`http://checkout.example/checkout?lang=${lang}`);
    await page.locator('#name').pressSequentially(TEXT[lang].name);
    await page.locator('#num').pressSequentially(CARD.num);
    await page.locator('#exp').pressSequentially(CARD.exp);
    await page.locator('#cvc').pressSequentially(CARD.cvc);
    await page.locator('h2').first().click(); // quitte les champs
    await page.mouse.move(1110, 530);
    await waitFor('4970 •••• •••• 7890');
    raw[`${lang}-1`] = { shot: await page.screenshot() };

    // Survol du 3e bloc ; le pointeur est placé juste sous les chiffres.
    const target = await page.locator('#num').evaluate((input) => {
      const b = input.getBoundingClientRect();
      const o = [...document.querySelectorAll('div[aria-hidden="true"]')]
        .find((d) => Math.abs(parseFloat(d.style.left) - b.left) < 1 && Math.abs(parseFloat(d.style.top) - b.top) < 1);
      const r = o.firstChild.children[11].getBoundingClientRect();
      return [Math.round(r.left + r.width / 2), Math.round(Math.min(r.bottom + 1, b.bottom - 4))];
    });
    await page.mouse.move(...target);
    await waitFor('4970 •••• 3456 7890');
    raw[`${lang}-2`] = { shot: await page.screenshot(), cursor: target };
  }
} finally {
  await ctx.close();
  rmSync(extDir, { recursive: true, force: true });
}

// --- Mise en page des captures (1280×800) -------------------------------------
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const icon = dataUrl('icons/icon-128.png', 'image/png');
  for (const lang of Object.keys(TEXT)) {
    for (const n of [1, 2]) {
      const { shot, cursor } = raw[`${lang}-${n}`];
      await page.goto(pathToFileURL(resolve('store/src/screenshot.html')).href);
      await page.evaluate((d) => window.fill(d), {
        ...TEXT[lang].shots[n - 1],
        icon,
        url: 'checkout.example/checkout',
        shot: `data:image/png;base64,${shot.toString('base64')}`,
        cursor,
        tags: TEXT[lang].tags,
      });
      await page.screenshot({ path: `${OUT}/screenshot-${n}-${lang}.png` });
    }
  }
  await page.close();
}

// --- Petite image promotionnelle (440×280) -----------------------------------
{
  const page = await browser.newPage({ viewport: { width: 440, height: 280 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(resolve('store/src/promo.html')).href);
  await page.evaluate((d) => window.fill(d), {
    icon: ICON_SVG,
    title: 'Hide Card Number',
    tagline: 'Pay online in public without showing your card to everyone around you.',
    pill: '4970 •••• •••• 7890',
  });
  await page.screenshot({ path: `${OUT}/promo-small-440x280.png` });
  await page.close();
}

await browser.close();
console.log('Icônes : icons/icon-{16,32,48,128}.png');
console.log(`Visuels : ${OUT}/screenshot-{1,2}-{en,fr}.png, ${OUT}/promo-small-440x280.png`);
