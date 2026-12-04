# Publier Hide Card Number sur les stores

Ce guide couvre le Chrome Web Store (qui sert aussi **Brave**), Firefox Add-ons, Microsoft Edge Add-ons et Opera add-ons. **Le même zip sert pour tous les stores.**

Textes à copier-coller : [`listing/en.md`](listing/en.md) (anglais, et réponses de l'onglet Confidentialité) et [`listing/fr.md`](listing/fr.md) (français).
Images : `icons/icon-128.png` et le dossier [`assets/`](assets/).

---

## 0. Préparer le paquet

Deux possibilités :

- **Le plus simple** : télécharger `hide-card-number-<version>.zip` dans la [dernière release GitHub](https://github.com/elfen/hide-card-number/releases/latest).
- **Ou le construire soi-même** :

  ```sh
  npm ci
  npx playwright install chromium
  npm run check          # lint, contrôle de confidentialité, tests Chromium
  npm run test:firefox   # construit le zip et le teste dans un vrai Firefox
  ```

  Le zip se trouve dans `dist/hide-card-number-<version>.zip`. Il ne contient que `manifest.json`, `mask.js`, `_locales/`, `icons/` et `LICENSE`.

Pour régénérer les icônes et les captures après une modification visuelle : `npm run build:assets`.

---

## 1. Chrome Web Store (Chrome et Brave)

**Coût** : 5 $ une seule fois. **Délai de revue** : quelques jours, parfois 2 à 3 semaines. L'extension s'exécute sur tous les sites, ce qui déclenche une revue approfondie.

### Créer le compte (une seule fois)
1. Ouvrir la [console développeur du Chrome Web Store](https://chrome.google.com/webstore/devconsole) avec le compte Google qui publiera.
2. Activer la **validation en deux étapes** sur ce compte Google (obligatoire).
3. Accepter le contrat développeur et payer les frais d'inscription.
4. Dans **Compte** : renseigner et vérifier l'e-mail de contact.
5. **Statut de professionnel (UE)** : comme particulier qui publie gratuitement, déclarer **« non-professionnel » (non-trader)**. Aucune coordonnée n'est alors affichée publiquement.

### Publier
1. **Nouvel élément**, puis envoyer le zip.
2. Onglet **Fiche Play Store / Store listing** :
   - Description : bloc « Detailed description » de `listing/en.md`.
   - Catégorie : *Privacy & Security* (ou la plus proche).
   - Langue : anglais.
   - Icône du store : `icons/icon-128.png`.
   - Captures : `assets/screenshot-1-en.png` et `assets/screenshot-2-en.png`.
   - Petite vignette promotionnelle : `assets/promo-small-440x280.png`.
   - Site officiel et URL d'assistance : voir le tableau « Links » de `listing/en.md`.
   - **Fiche en français** : dans le sélecteur de langue de la fiche, choisir *Français*, coller la description de `listing/fr.md` et les captures `-fr`. Les autres langues reprennent automatiquement le nom et la description courte traduits dans l'extension.
3. Onglet **Pratiques de confidentialité** : copier les réponses de la section « Chrome Web Store — Privacy practices » de `listing/en.md` (usage unique, justification de l'accès à tous les sites, pas de code distant, aucune donnée cochée, les 3 certifications, URL de la politique de confidentialité).
4. Onglet **Distribution** : *Public*, toutes les régions, gratuit.
5. **Envoyer pour examen.** Le champ de notes pour l'examinateur peut reprendre le bloc « Notes for reviewers ».

### Brave
Rien à faire. Brave installe les extensions directement depuis le Chrome Web Store : le lien de la fiche Chrome fonctionne dans Brave.

---

## 2. Firefox Add-ons (addons.mozilla.org)

**Coût** : gratuit. **Délai** : la validation automatique est immédiate. Une revue humaine peut avoir lieu ensuite.

1. Se connecter au [Developer Hub](https://addons.mozilla.org/developers/) avec un compte Mozilla (gratuit).
2. **Soumettre un nouveau module**, puis choisir **Sur ce site** (fiche publique).
3. Envoyer le zip. La validation automatique doit passer sans erreur : c'est déjà vérifié par `web-ext lint` dans la CI.
4. Compatibilité : **Firefox** (bureau). Laisser *Firefox pour Android* décoché tant que ce n'est pas testé sur Android.
5. **Code source** : répondre **Non**. Le paquet contient le code source lisible, sans compilation ni minification.
6. Fiche :
   - Nom : `Hide Card Number`.
   - Résumé et description : `listing/en.md`. Ajouter ensuite la traduction française depuis la page de la fiche (*Gérer les traductions*) avec `listing/fr.md`.
   - Catégorie : *Confidentialité et sécurité*.
   - Licence : **MIT**.
   - Politique de confidentialité : coller le contenu de `PRIVACY.md`, ou laisser vide puisqu'aucune donnée n'est collectée.
   - Captures d'écran : les fichiers `assets/screenshot-*-en.png`.
   - Liens d'assistance : voir `listing/en.md`.
7. Publier.

L'identifiant de l'extension est fixé dans le manifeste (`hide-card-number@elfen`) : les mises à jour seront reconnues automatiquement.

---

## 3. Microsoft Edge Add-ons (facultatif)

**Coût** : gratuit. **Délai** : jusqu'à 7 jours ouvrés.

1. S'inscrire au programme Microsoft Edge dans le [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/overview) avec un compte Microsoft, comme **particulier**.
2. **Créer une extension**, puis envoyer le même zip.
3. **Disponibilité** : publique, tous les marchés.
4. **Propriétés** :
   - Catégorie : *Productivité*.
   - URL de la politique de confidentialité : celle de `listing/en.md`.
   - Site web et support : voir `listing/en.md`.
   - Question « accès à des informations personnelles » : **Non**.
5. **Fiches du store** :
   - Anglais : description détaillée, logo `icons/icon-128.png`, petite vignette `assets/promo-small-440x280.png`, captures `-en`.
   - Ajouter le français avec `listing/fr.md`.
6. Notes de certification : bloc « Notes for reviewers ».
7. **Publier.**

---

## 4. Opera add-ons (facultatif)

**Coût** : gratuit. **Délai** : revue manuelle, parfois plusieurs semaines.

1. Se connecter au [portail développeur Opera](https://addons.opera.com/developer/) avec un compte Opera.
2. **Upload new extension**, puis envoyer le même zip.
3. Renseigner la fiche :
   - Textes : `listing/en.md`.
   - Catégorie : *Privacy & Security*.
   - Icône, captures et vignette.
4. Envoyer pour modération.

Les utilisateurs d'Opera peuvent aussi installer l'extension depuis le Chrome Web Store, avec le module « Install Chrome Extensions ».

---

## Publier une mise à jour

1. Augmenter la version dans `manifest.json` **et** `package.json`, puis compléter `CHANGELOG.md`.
2. `npm run check && npm run test:firefox`.
3. Commit, tag `vX.Y.Z`, push, puis créer la release GitHub avec le zip de `dist/`.
4. Envoyer le nouveau zip sur chaque store : *Package / Nouvelle version*. La fiche et les réponses de confidentialité sont conservées.

Le numéro de version doit toujours augmenter : les stores refusent un zip dont la version est déjà publiée.
