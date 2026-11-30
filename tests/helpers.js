import { expect } from '@playwright/test';

// Texte affiché par la surcouche posée sur un champ (null si non masqué).
export function shownText(locator) {
  return locator.evaluate((input) => {
    const r = input.getBoundingClientRect();
    const overlay = [...document.querySelectorAll('div[aria-hidden="true"]')].find((d) =>
      d.style.display !== 'none' &&
      Math.abs(parseFloat(d.style.left) - r.left) < 1 &&
      Math.abs(parseFloat(d.style.top) - r.top) < 1);
    return overlay ? overlay.textContent : null;
  });
}

export async function expectShown(locator, text) {
  await expect.poll(() => shownText(locator)).toBe(text);
}

// Le vrai texte du champ est-il rendu invisible ?
export function isHidden(locator) {
  return locator.evaluate((i) => getComputedStyle(i).webkitTextFillColor === 'rgba(0, 0, 0, 0)');
}
