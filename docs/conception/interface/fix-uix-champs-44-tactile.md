# Correctif : champs de formulaire à 44 px sur écran tactile · plan court

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) · correctif global RI-18 [B], décidé par le chef le 18 déc. 2026 (18 h 07), transmis par le coordinateur |
| Origine | recettes du 18 déc. : DOC-03 lot B (D-2) et VSC-15b (D-4). Sur écran tactile, les `TextField` et `Select` de MUI font 39 px de haut. Boutons, onglets et liens tiennent déjà 44 px |
| Branche | `fix/uix-champs-44-tactile`, depuis `origin/main` (`bf700917`) |
| Dossier de travail | `..\travaux-planner\fix-uix-champs-44` |
| Taille | S · thème du site seul, sans route, sans migration, sans dépendance, sans donnée d'élève |
| Rédigé par | agent de Cursor (Grok 4.7), le 18 décembre 2026 |
| **Validé** | **par le coordinateur, d'avance, le 18 déc. 2026** (message de mission `fix-ri18-champs-44`), si le plan s'en tient à une surcharge de `MuiInputBase` dans le thème du site, `min-height` 44 px sous `@media (pointer: coarse)` seulement |

## 1. Objet et critère de « terminé »

RI-18 [B] : 44 × 44 px pour tout écran tactile. À la fin :

- sous `@media (pointer: coarse)`, chaque `MuiInputBase` (champ et liste déroulante) a `min-height: 44` ;
- à la souris (`pointer: fine`), la hauteur des champs ne change pas ;
- aucun écran n'est retouché un par un ;
- un test unitaire lit le thème et vérifie la règle ; il échoue sur le thème d'avant ;
- à 390 px, en émulation tactile, un champ de `/documents` fait 44 px, une fiche de projet de filière ne déborde pas, et la suite unitaire du site est verte.

## 2. Ce qui existe

Relevé sur `origin/main` (`bf700917`), le 18 déc.

| Pièce | Fichier | État |
|---|---|---|
| Thème MUI | `frontend/src/design-system/themeCharte.js` | `construireTheme` pose `components: composantsCharte(j)` |
| Surcharges MUI | `frontend/src/design-system/composantsCharte.js` | boutons, icônes, onglets et lignes de liste à `minHeight: 44`. `MuiTextField` a `size: 'small'`. `MuiOutlinedInput` n'a pas de hauteur minimale. Aucune entrée `MuiInputBase` |
| Test du thème | `frontend/src/design-system/themeCharte.test.js` | lit `construireTheme` ; vérifie déjà les cibles de 44 px des boutons |
| Champs déjà à 44 px | `ChampsProjet.jsx` | le formulaire de projet pose déjà `minBlockSize: 44` sur `.MuiInputBase-root`, à la souris comme au toucher |
| `/documents` sur cette base | `Documents.jsx`, `DocumentsRegistre.jsx` | DOC-01 : filtres « Type » et « Statut » (`TextField` `size="small"`). Le libellé « État des demandes » appartient à DOC-03 lot B, absent de cette base |

`MuiInputBase` est la racine commune des `TextField`, des `Select` et de l'`Autocomplete`. Une surcharge unique couvre tout le site.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | La surcharge va-t-elle dans `themeCharte.js` ou dans `composantsCharte.js` ? | `composantsCharte.js` : c'est le fichier des surcharges MUI, appelé par `themeCharte.js` | le message de mission accepte « le fichier de thème qui crée le thème MUI » ; les surcharges y sont déjà | non |
| 2 | « État des demandes » n'est pas sur `origin/main`. Que mesurer à 390 px ? | les filtres « Type » et « Statut » de `/documents` (DOC-01), et une fiche `/projets-filiere/<id>` | à noter dans le rapport | non |

## 4. Solution

Dans `composantsCharte`, ajouter :

```js
MuiInputBase: {
    styleOverrides: {
        root: { '@media (pointer: coarse)': { minHeight: 44 } },
    },
},
```

`@media (pointer: coarse)` suit RI-18 et le guide d'adaptation au facteur de forme (Modern Web Guidance) : la requête porte sur le pointeur, pas sur la largeur. Rien n'est posé hors de cette requête : la souris garde la hauteur actuelle.

```mermaid
flowchart LR
    themeCharte["themeCharte.js construireTheme"] --> composantsCharte["composantsCharte.js"]
    composantsCharte --> inputBase["MuiInputBase minHeight 44 si pointer coarse"]
    inputBase --> champs["TextField Select Autocomplete"]
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/interface/fix-uix-champs-44-tactile.md` | créé | ce plan | court |
| `frontend/src/design-system/composantsCharte.js` | modifié | surcharge `MuiInputBase` | +5 lignes |
| `frontend/src/design-system/themeCharte.test.js` | modifié | test de régression | +10 lignes |
| `docs/plan/modules/UIX-interface.md` | modifié | une ligne dans « Ce qui existe » | +2 lignes |
| `docs/sessions/2026-12-18-fix-uix-champs-44-tactile.md` | créé | fiche de session | modèle |

`suivi.md` reste au coordinateur. Aucun écran, aucune dépendance.

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation, aucun droit, aucune route. EP-11 (cibles) et RI-18. EP-19 : le thème gagne quelques octets, sans média.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| RI-18 | règles d'interface, étude 18 | appliquée | 44 px au toucher, une fois pour tout le site |
| facteur de forme | Modern Web Guidance, `form-factor-adaptation` | appliquée | `@media (pointer: coarse)`, `min-height` plutôt qu'une hauteur fixe |

Public : tout rôle qui saisit sur le site, d'abord le supérieur du pilote. Neutre pour la suite.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : le correctif agrandit les champs déjà à l'écran | — |
| **B. Connexion lente ou coupée** | le thème ne change pas le poids de façon mesurable | suite unitaire |
| **C. Ordinateur et projecteur, ou rien dans la salle** | à la souris, rien ne change ; au toucher, les champs passent à 44 px | mesure à 390 px |

Aucun pays supposé.

## 8. Tests

1. Test unitaire dans `themeCharte.test.js` : `construireTheme('light', 'fr').components.MuiInputBase.styleOverrides.root['@media (pointer: coarse)'].minHeight === 44`, et pas de `minHeight` hors de cette requête. Lancé d'abord sur le thème d'avant : il doit échouer.
2. `npm run test:unit` dans `frontend/`.
3. À 390 px, émulation tactile : `/documents` (hauteur d'un filtre) et une fiche `/projets-filiere/<id>` (pas de débordement horizontal).

## 9. Étapes de livraison

1. Ce plan, commité seul.
2. Le test, lancé sur le thème d'avant (échec attendu).
3. La surcharge, le test vert, la suite unitaire, la mesure à 390 px.
4. Fichier du module, fiche de session.

## 10. Risques et retour arrière

Un champ déjà plus haut que 44 px reste plus haut (`min-height`). Un champ multiligne (`multiline`) grandit déjà avec le texte. Retour arrière : retirer la surcharge et le test.

## 11. Hors périmètre

Les cases à cocher, les puces, le lien « Aller au contenu », les champs natifs cachés des listes MUI, DOC-03 lot B, VSC-15b, le mobile, la vitrine.
