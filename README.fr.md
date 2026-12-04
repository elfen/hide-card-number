# Hide Card Number

[![CI](https://github.com/elfen/hide-card-number/actions/workflows/ci.yml/badge.svg)](https://github.com/elfen/hide-card-number/actions/workflows/ci.yml)
[![CodeQL](https://github.com/elfen/hide-card-number/actions/workflows/codeql.yml/badge.svg)](https://github.com/elfen/hide-card-number/actions/workflows/codeql.yml)
[![Dernière version](https://img.shields.io/github/v/release/elfen/hide-card-number?label=version)](https://github.com/elfen/hide-card-number/releases/latest)
[![Licence MIT](https://img.shields.io/github/license/elfen/hide-card-number?label=licence)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/manifest-v3-4285F4?logo=googlechrome&logoColor=white)](manifest.json)
<br>
[![Permissions : aucune](https://img.shields.io/badge/permissions-aucune-brightgreen)](scripts/check-privacy.js)
[![Requêtes réseau : aucune](https://img.shields.io/badge/requ%C3%AAtes%20r%C3%A9seau-aucune-brightgreen)](scripts/check-privacy.js)
[![Données collectées : aucune](https://img.shields.io/badge/donn%C3%A9es%20collect%C3%A9es-aucune-brightgreen)](SECURITY.md)
[![Dépendances : 0](https://img.shields.io/badge/d%C3%A9pendances-0-brightgreen)](package.json)
[![Langues : 27](https://img.shields.io/badge/langues-27-blue)](_locales)

🇬🇧 [English](README.md) · 🇫🇷 Français

Extension Chrome / Firefox qui masque à l'écran votre numéro de carte bancaire, le CVV et la date d'expiration pendant que vous les tapez. Utile dans le train, au café, en open space…

```
4111 •••• •••• 1111      CVV  •••      Expiration  ••/••
```

- **Numéro** : les 4 premiers chiffres restent visibles. Les 4 derniers s'affichent quand le numéro est complet ou quand vous quittez le champ.
- **CVV et date d'expiration** : entièrement masqués.
- **Survol à la souris** : passez la souris sur un bloc de 4 chiffres pour l'afficher en clair. Il se masque de nouveau dès que la souris quitte le bloc. Cela marche aussi pour le CVV et la date.

L'extension ne change que **l'affichage**. La valeur envoyée au site reste exacte. Elle ne demande aucune permission particulière et ne fait aucun appel réseau. Tout le code tient dans [`mask.js`](mask.js).

## Installation

### Chrome, Edge, Brave, Opera (navigateurs Chromium)

1. Téléchargez ou clonez ce dossier et placez-le à un endroit définitif. Le navigateur le relit à chaque démarrage : ne le déplacez pas et ne le supprimez pas ensuite.
2. Ouvrez `chrome://extensions` (sous Edge : `edge://extensions`).
3. Activez le **Mode développeur** (interrupteur en haut à droite).
4. Cliquez sur **Charger l'extension non empaquetée** et choisissez ce dossier.
5. L'extension apparaît dans la liste. Rechargez les pages de paiement déjà ouvertes.

Chrome peut afficher au démarrage un avertissement sur les extensions en mode développeur. C'est normal pour une extension non publiée sur le Chrome Web Store.

**Mise à jour** : après une modification des fichiers, cliquez sur ↻ sur la carte de l'extension dans `chrome://extensions`.

### Firefox

1. Ouvrez `about:debugging#/runtime/this-firefox`.
2. Cliquez sur **Charger un module complémentaire temporaire…** et choisissez le fichier `manifest.json` de ce dossier.

Firefox retire l'extension à sa fermeture. Pour l'installer de façon permanente, il faut la faire signer par Mozilla (sur addons.mozilla.org, éventuellement en distribution non listée).

## Essayer sans installer

Ouvrez [`test.html`](test.html) dans le navigateur : la page charge directement `mask.js`. Elle contient des champs de carte classiques, des champs reconnus seulement par leur libellé dans plusieurs langues, et des champs qui ne doivent pas être masqués (nom, adresse).

## Détection des champs

Un champ est reconnu comme numéro, CVV ou date d'expiration :

1. grâce à l'attribut standard `autocomplete` (`cc-number`, `cc-csc`, `cc-exp`…) ;
2. sinon, grâce à son libellé (`<label>`, placeholder, `name`, `id`, `aria-label`, champs Stripe) dans les langues européennes : EN, FR, ES, PT, IT, DE, NL, DA, SV, NO, IS, FI, PL, CS, SK, HU, RO, BG, EL, HR, SR, SL, LT, LV, ET, GA, MT, TR, RU, UK ;
3. sinon, quand il contient un numéro de carte complet et valide (contrôle de Luhn). Dans ce cas, le masquage ne démarre qu'une fois le numéro entièrement tapé.

Les formulaires de paiement intégrés dans un cadre venant d'un autre site (Stripe, Adyen…) sont pris en charge.

Pour ajouter un libellé, complétez l'objet `TERMS` en haut de `mask.js` (une ligne par langue). Écrivez le terme normalement, avec ses accents. Un espace dans un terme accepte un espace, `_`, `.`, `-` ou rien du tout.

## Qualité et sécurité

Chaque badge en haut de cette page repose sur une vérification automatique, lancée à chaque commit :

| Vérification | Ce qu'elle garantit |
|---|---|
| [Contrôle de confidentialité](scripts/check-privacy.js) | Aucune permission, aucun script d'arrière-plan, aucun accès réseau, aucun stockage, ni `eval` ni HTML injecté. Collecte de données déclarée à Firefox : *aucune*. La CI échoue si l'un de ces points change. |
| [Tests de bout en bout](tests/) | L'extension tourne dans un vrai Chromium : masquage, valeur réelle transmise au site, aucun chiffre révélé pendant la saisie, affichage au survol, détection en 30 langues, faux positifs évités, et fonctionnement en tant qu'extension installée dans un formulaire de paiement intégré depuis un autre site. |
| [Test Firefox](tests/firefox.js) | Le zip destiné aux stores est installé dans un vrai Firefox et vérifié dans un formulaire de paiement intégré depuis un autre site. |
| [web-ext lint de Mozilla](https://github.com/mozilla/web-ext) | Le validateur officiel d'extensions de Mozilla : 0 erreur, 0 avertissement. |
| [ESLint](eslint.config.js) | Règles JavaScript recommandées, 0 problème. |
| [CodeQL](https://github.com/elfen/hide-card-number/security/code-scanning) | L'analyse de sécurité de GitHub, à chaque push et chaque semaine. |
| [Dependabot](.github/dependabot.yml) | Maintient à jour les outils de développement et les actions de CI. L'extension elle-même n'a aucune dépendance. |

Politique de confidentialité : [PRIVACY.md](PRIVACY.md). Une faille de sécurité ? Voir [SECURITY.md](SECURITY.md) pour la signaler en privé.

Pour lancer toutes les vérifications en local :

```sh
npm ci
npx playwright install chromium
npm run check          # lint, contrôle de confidentialité, tests Chromium
npm run test:firefox   # construit le zip des stores et le teste dans Firefox
```

Autres commandes : `npm run build` crée le paquet des stores dans `dist/`, et `npm run build:assets` régénère les icônes et les visuels des stores. Les fiches des stores et le guide de publication sont dans [`store/`](store/).

## Limites

- Les champs très personnalisés (texte dessiné dans un canvas, un caractère par case…) peuvent ne pas être reconnus.
- Un libellé ambigu peut faire masquer un champ sans rapport, par exemple « numéro de carte » de fidélité ou la date d'expiration d'une pièce d'identité. Seul l'affichage change : la saisie n'est pas affectée.
- L'extension ne protège que l'écran. Pour le reste : carte virtuelle, Apple Pay / Google Pay, filtre de confidentialité.

## Fichiers

| Fichier | Rôle |
|---|---|
| `manifest.json` | Déclaration de l'extension (Manifest V3) |
| `mask.js` | Détection des champs et masquage |
| `_locales/` | Nom et description de l'extension en 27 langues |
| `test.html` | Page de test manuelle |
| `tests/` | Tests automatiques de bout en bout (Playwright) |
| `scripts/check-privacy.js` | Contrôle automatique de confidentialité |
| `.github/` | CI, CodeQL et Dependabot |
| `icons/` | Icônes de l'extension (16, 32, 48, 128 px) |
| `store/` | Fiches des stores, visuels et guide de publication |
| `PRIVACY.md` | Politique de confidentialité |
| `SECURITY.md` | Politique de sécurité |
| `CHANGELOG.md` | Historique des versions |

## Licence

[MIT](LICENSE) © 2026 Matthieu ([elfen](https://github.com/elfen)). Utilisation, modification et redistribution libres, y compris commerciales, à condition de conserver la mention de copyright et de citer l'auteur.
