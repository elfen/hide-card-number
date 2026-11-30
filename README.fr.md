# Hide Card Number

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
| `test.html` | Page de test |

## Licence

[MIT](LICENSE) © 2026 Matthieu ([elfen](https://github.com/elfen)). Utilisation, modification et redistribution libres, y compris commerciales, à condition de conserver la mention de copyright et de citer l'auteur.
