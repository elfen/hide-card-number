import { test, expect } from '@playwright/test';
import { shownText, expectShown, isHidden } from './helpers.js';

// test.html charge mask.js directement dans la page.
test.beforeEach(async ({ page }) => {
  await page.goto('/test.html');
});

test('masks card number, expiry and CVV while the site keeps the real values', async ({ page }) => {
  await page.locator('#num').pressSequentially('4970 1012 3456 7890');
  await page.locator('#exp').pressSequentially('12/28');
  await page.locator('#cvc').pressSequentially('123');
  await page.locator('#plain').focus();

  await expectShown(page.locator('#num'), '4970 •••• •••• 7890');
  await expectShown(page.locator('#exp'), '••/••');
  await expectShown(page.locator('#cvc'), '•••');
  for (const id of ['#num', '#exp', '#cvc']) expect(await isHidden(page.locator(id))).toBe(true);

  await expect(page.locator('#num')).toHaveValue('4970 1012 3456 7890');
  await expect(page.locator('#exp')).toHaveValue('12/28');
  await expect(page.locator('#cvc')).toHaveValue('123');
});

test('does not reveal digits one by one while the number is being typed', async ({ page }) => {
  const num = page.locator('#num');
  await num.click();
  const seen = [];
  for (const digit of '411111111111111') {
    await page.keyboard.type(digit);
    seen.push(await shownText(num));
  }
  // Pendant la saisie, seuls les 4 premiers chiffres apparaissent.
  for (const text of seen) expect(text.replace(/•/g, '')).toBe(text.slice(0, Math.min(4, text.length)));
  // Numéro complet et valide (Luhn) : les 4 derniers apparaissent.
  await page.keyboard.type('1');
  await expectShown(num, '4111••••••••1111');
});

test('leaves unrelated fields untouched', async ({ page }) => {
  await page.locator('#name').fill('Jane Doe');
  await page.locator('#addr').fill('12 Main Street 75001');
  expect(await isHidden(page.locator('#name'))).toBe(false);
  expect(await isHidden(page.locator('#addr'))).toBe(false);
});

test('hovering a group of 4 digits reveals it, moving away hides it again', async ({ page }) => {
  const num = page.locator('#num');
  await num.pressSequentially('4970 1012 3456 7890');
  await page.locator('#plain').focus();
  await expectShown(num, '4970 •••• •••• 7890');

  // Centre du caractère n° i affiché sur le champ numéro.
  const center = (i) => num.evaluate((input, idx) => {
    const box = input.getBoundingClientRect();
    const overlay = [...document.querySelectorAll('div[aria-hidden="true"]')]
      .find((d) => Math.abs(parseFloat(d.style.left) - box.left) < 1 && Math.abs(parseFloat(d.style.top) - box.top) < 1);
    const r = overlay.firstChild.children[idx].getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }, i);

  const hover = async (i) => {
    await page.mouse.move(1, 1);
    await page.waitForTimeout(30);
    await page.mouse.move(...(await center(i)));
  };

  await hover(6); // 2e bloc
  await expectShown(num, '4970 1012 •••• 7890');
  await hover(11); // 3e bloc
  await expectShown(num, '4970 •••• 3456 7890');
  await page.mouse.move(1, 1);
  await expectShown(num, '4970 •••• •••• 7890');

  await page.locator('#cvc').pressSequentially('123');
  await page.locator('#plain').focus();
  const cvc = await page.locator('#cvc').boundingBox();
  await page.mouse.move(cvc.x + 15, cvc.y + cvc.height / 2);
  await expectShown(page.locator('#cvc'), '123');
  await page.mouse.move(1, 1);
  await expectShown(page.locator('#cvc'), '•••');
});

// Libellé -> type attendu. On tape « 123456 » : un numéro affiche « 1234•• »,
// un CVV ou une date « •••••• », un champ ignoré rien.
const LABELS = [
  ['Card number', 'number'], ['N° de carte', 'number'], ['Numéro de CB', 'number'],
  ['Número de tarjeta', 'number'], ['Número do cartão', 'number'], ['Numero della carta', 'number'],
  ['Kartennummer', 'number'], ['Kartennr.', 'number'], ['Creditcardnummer', 'number'],
  ['Kortnummer', 'number'], ['Kortin numero', 'number'], ['Nr karty', 'number'],
  ['Číslo karty', 'number'], ['Kártyaszám', 'number'], ['Număr de card', 'number'],
  ['Номер на картата', 'number'], ['Αριθμός κάρτας', 'number'], ['Broj kartice', 'number'],
  ['Številka kartice', 'number'], ['Įveskite kortelės numerį', 'number'], ['Kartes numurs', 'number'],
  ['Kaardinumber', 'number'], ['KART NUMARASI', 'number'], ['Номер карти', 'number'],
  ['CVV', 'secret'], ['Code de sécurité', 'secret'], ['Codice di sicurezza', 'secret'],
  ['Prüfnummer', 'secret'], ['Kontrollsiffror', 'secret'], ['Kod bezpieczeństwa', 'secret'],
  ['Κωδικός ασφαλείας', 'secret'], ['Įveskite saugos kodą', 'secret'],
  ['Expiry date', 'secret'], ['Date d’expiration', 'secret'], ['Fecha de caducidad', 'secret'],
  ['Verfallsdatum', 'secret'], ['Vervaldatum', 'secret'], ['Gyldig til', 'secret'],
  ['Ważna do', 'secret'], ['Platnost do', 'secret'], ['Voimassaoloaika', 'secret'],
  ['Дійсна до', 'secret'], ['MM / YY', 'secret'],
  // Faux positifs à éviter
  ['Account number', null], ['Date of birth (DD/MM/YYYY)', null], ['JJ/MM/AAAA', null],
  ['Voimassa oleva sähköpostiosoite', null], ['Kehtiv e-posti aadress', null],
  ['Platnost hesla', null], ['Email', null], ['Phone number', null], ['Postcode', null],
];

test('detects card fields from their labels in European languages', async ({ page }) => {
  await page.evaluate((labels) => {
    labels.forEach(([text], i) => {
      const label = document.createElement('label');
      label.textContent = text + ' ';
      const input = document.createElement('input');
      input.id = `l${i}`;
      if (text === 'Account number') input.name = 'acc_number';
      label.append(input);
      document.body.append(label);
    });
  }, LABELS);

  const failures = [];
  for (const [i, [text, kind]] of LABELS.entries()) {
    const input = page.locator(`#l${i}`);
    await input.fill('123456');
    // Deux images : le défilement provoqué par fill() repositionne les
    // surcouches à l'image suivante.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    const shown = await shownText(input);
    const got = shown === null ? null : shown === '1234••' ? 'number' : shown === '••••••' ? 'secret' : shown;
    if (got !== kind) failures.push(`${text}: ${got} (expected ${kind})`);
  }
  expect(failures).toEqual([]);
});
