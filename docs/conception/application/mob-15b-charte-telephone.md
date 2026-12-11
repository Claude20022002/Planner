# MOB-15b · Charte : pas et couleurs du téléphone — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D (l'application mobile), ouvert par le chef le 9 déc. |
| Origine | audit MOB-15 ([mob-15-audit-ecrans.md](mob-15-audit-ecrans.md), branche `etude/mob-15-audit-ecrans`) : § 9, G11-7, questions 2 et 9 du § 14, réponses du chef au § 15 |
| Mission | confiée par le coordinateur le 11 déc. (session « Coordination Planner du 11 décembre ») |
| Branche | `feat/mob-15b-charte-telephone`, depuis `origin/main` `6a11b200` |
| Taille | S ; ni migration, ni sécurité, ni donnée de mineur ; les choix de produit sont faits (chef, § 15 de l'audit, et § 3 ci-dessous) |
| Source lue | `origin/feat/mob-ab-c` `5719c840`, en lecture seule (`mobile/src/theme.js`, `mobile/src/jeux/`, écrans qui écrivent sur la scène) |
| **Validé** | coordinateur, 11 déc., 18 h 54 (plan 9afae932) |

## 1. Objet et critère de « terminé »

Réponses du chef du 11 déc. : **(2)** la charte gagne deux pas pour le téléphone, 4 et 12 px, et `text-base` passe à 17 px ; **(9)** les couleurs des scènes de personnage entrent dans `shared/charte/jetons.json`, avec leurs paires de contraste dans le test de la charte. MOB-15b fait la partie **charte** de ces réponses. La partie mobile reste aux lots de Cursor : `tailwind.config.js` et les écrans (lot 12), `theme.js` et la scène (lot 2, G11-7).

**Terminé quand :**

1. `jetons.json` (version 7) porte `espace-0-5` (4 px) et `espace-1-5` (12 px), **sans** le drapeau « site » ;
2. le jeton `texte` garde 1.0625rem (17 px), et son rôle dit qu'il est aussi le `text-base` du téléphone ;
3. une famille `scene` porte les couleurs propres de la scène des jeux, aux valeurs affichées aujourd'hui, avec leurs paires de contraste ;
4. `node shared/charte/generer.mjs --verifier` passe, et `charte.test.js` (tests 1 à 10, plus 11 à 13) est vert ;
5. le CSS du site vitrine ne change que par sa ligne d'en-tête (version 7) : mêmes variables, mêmes valeurs.

## 2. Ce qui existe

| Élément | Où | Constat |
|---|---|---|
| Espaces | `jetons.json`, famille `espaces` : `espace-1` à `espace-5` = 8, 16, 24, 40, 64 px, tous « site » | Pas de 4 ni de 12 px : C les emploie 467 fois (audit, § 9) |
| Texte courant | famille `typographie`, `texte` = `1.0625rem` (17 px), « site » | La charte dit déjà 17 px. Sur C, `text-base` vaut 16 px parce que `mobile/tailwind.config.js` ne lit pas la famille `typographie` |
| Scène des jeux | C, `mobile/src/theme.js` : `sceneDe(principale)` calcule ciel, collines, nuages, arbres, texte et texte atténué depuis la couleur principale (bleu nuit par défaut, celle de l'école sinon, `marque.js`) | Valeurs hors charte, posées en style direct par sept écrans : `jeux.jsx` (prénom, points), `quiz-direct/[id].jsx` (« Réponse envoyée »), `jeu-direct/[id].jsx`, `resultats/[id].jsx` (score), `devoir/[id].jsx` (note), `terminal.jsx` |
| Contraste de la scène | C, `mobile/__tests__/theme.test.js:83-84` | Vérifié pour la scène par défaut, texte et texte atténué sur le ciel seulement : rien sur les nuages, rien avec une couleur d'école. L'audit (G11-7) dit « vérifié nulle part » : c'est vrai pour la charte, pas tout à fait pour le mobile |
| Générateur | `shared/charte/generer.mjs` (185 lignes) | Écrit `vitrine/src/styles/jetons.css` (jetons « site » seulement) et `shared/charte/README.md` ; chaque famille a un titre (`TITRES`) ; les listes de paires sont titrées « Clair » ou « Sombre » |
| Contrôle | `shared/charte/contraste.mjs` | Lit toute couleur `#RRGGBB` de toute famille, et toute liste de `paires` : une famille et une liste nouvelles sont contrôlées sans changer ce fichier |

**Valeurs de la scène par défaut**, calculées par `sceneDe('#17395C')` et mesurées le 11 déc. :

| Rôle | Valeur | D'où |
|---|---|---|
| ciel | `#17395C` | = `bleu-nuit` |
| collines et arbres | `#0D1F33` | bleu nuit mêlé de noir à 45 % |
| nuages | `#3A5774` | bleu nuit mêlé de blanc à 15 % |
| texte | `#FFFFFF` | = `blanc` |
| texte atténué | `#D1D7DE` | bleu nuit mêlé de blanc à 80 % |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef (11 déc., outil de questions) |
|---|---|---|---|
| 1 | Noms des deux pas | `espace-0-5` et `espace-1-5` : l'échelle compte en pas de 8 px (`espace-1` = 8 px) | **oui** |
| 2 | Ce qui entre dans `jetons.json` pour la scène | une famille `scene` avec ses couleurs propres seulement (`scene-collines`, `scene-nuages`, `scene-texte-attenue`) ; ciel = `bleu-nuit`, texte = `blanc`, dits dans le guide comme pour le panneau ; valeurs d'aujourd'hui gardées | **oui** |
| 3 | La scène aux couleurs de l'école : avec une couleur d'école valide, le texte atténué tombe sous 4,5:1 (4,46 sur `#2A679F`, 4,02 sur `#0B66D6`) | la charte porte la scène par défaut et ses paires ; le lot 2 de Cursor fait lire ces jetons à `sceneDe()` et ajuste la scène d'une école jusqu'à 4,5:1, avec un test sur plusieurs couleurs | **oui** |

## 4. Solution

### (a) Deux pas réservés au téléphone

Dans la famille `espaces`, à la suite de `espace-1` :

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `espace-0-5` | `0.25rem` (4 px) | écart le plus serré du téléphone : icône et son texte, lignes d'un bloc | — |
| `espace-1-5` | `0.75rem` (12 px) | écart serré du téléphone : entre les lignes d'une liste, marge d'une carte compacte | — |

Sans le drapeau « site » : `cssSite` les écarte, le CSS du site vitrine garde exactement ses variables (test 7, `NOMS_DU_SITE`, inchangé). Le site web (`frontend/`) ne lit pas la famille `espaces`. Valeurs en `rem`, comme le reste de l'échelle : `tailwind.config.js` convertit déjà en px (`px(rem)`).

### (b) `text-base` à 17 px

La valeur est déjà dans la charte : `texte` = `1.0625rem`, soit 17 px. **Rien ne change pour le site** : la vitrine écrit déjà `--texte: 1.0625rem`, et le web ne lit de `typographie` que `police`. Seul le rôle du jeton change : « texte courant (17 px) : site, web et `text-base` du téléphone ». Le rôle n'entre pas dans le CSS ; seul le guide change.

Ce qui fait passer le téléphone à 17 px, c'est le **lot 12** : `mobile/tailwind.config.js` lit `typographie.texte` pour `fontSize.base`, avec l'interligne `interligne-texte` (1,5, soit 25,5 px), puis les tailles hors charte sont ramenées à l'échelle. Ce fichier n'est pas touché ici.

### (c) Couleurs des scènes de personnage

Une famille nouvelle `scene`, placée après `panneau`. Comme le panneau, elle ne porte que ses couleurs propres :

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `scene-collines` | `#0D1F33` | collines et arbres de la scène des jeux (décor) | — |
| `scene-nuages` | `#3A5774` | nuages de la scène (décor, mais du texte peut passer dessus) | — |
| `scene-texte-attenue` | `#D1D7DE` | texte secondaire écrit sur la scène : points, « /20 », bonnes réponses | — |

Le guide dit, en tête de la famille : la scène est la même en clair et en sombre ; ciel `bleu-nuit`, texte `blanc` ; avec les couleurs de l'école, le mobile la calcule et garde 4,5:1 (lot 2).

**Paires**, dans une troisième liste `paires.scene`, titrée « Scène des jeux (clair et sombre) » dans le guide. Tout le texte de la scène est petit ou moyen (de 14 à 24 px, et le score en 48 px) : seuil de 4,5:1 partout.

| Texte | Fond | Rapport | Seuil |
|---|---|---|---|
| `blanc` | `bleu-nuit` (ciel) | 11,82:1 | 4,5:1 (déjà déclarée en clair ; reprise ici pour que la scène soit entière) |
| `scene-texte-attenue` | `bleu-nuit` | 8,16:1 | 4,5:1 |
| `blanc` | `scene-nuages` | 7,51:1 | 4,5:1 |
| `scene-texte-attenue` | `scene-nuages` | 5,18:1 | 4,5:1 |
| `blanc` | `scene-collines` | 16,65:1 | 4,5:1 |
| `scene-texte-attenue` | `scene-collines` | 11,49:1 | 4,5:1 |

Le texte peut toucher les nuages : dans `jeux.jsx`, le bloc du prénom (de 40 à 116 px du haut de la scène, sur toute la largeur après le personnage) croise le nuage 2 (de 44 à 76 px). D'où les paires sur `scene-nuages`.

```mermaid
flowchart LR
    J["jetons.json v7<br/>espace-0-5, espace-1-5<br/>famille scene, paires.scene"] --> G["generer.mjs<br/>contrôle des paires"]
    G --> CSS["vitrine/src/styles/jetons.css<br/>en-tête seul (v7)"]
    G --> R["shared/charte/README.md<br/>guide"]
    J --> I["index.js<br/>export scene"]
    I -.->|lot 12, Cursor| TW["mobile/tailwind.config.js<br/>espaces, text-base"]
    I -.->|lot 2, Cursor| TH["mobile/src/theme.js<br/>sceneDe() lit scene"]
```

### (d) Fichiers régénérés et ceux qui les lisent

| Sortie de `generer.mjs` | Ce qui change | Qui la lit | Effet |
|---|---|---|---|
| `vitrine/src/styles/jetons.css` | la ligne d'en-tête (version 6 → 7) ; corps et empreinte inchangés | `vitrine/src/components/socle/Gabarit.astro` ; `vitrine/tests/jetons.test.js` (paires du site) | aucun : mêmes variables, mêmes valeurs. Le workflow `vitrine.yml` se déclenche (chemin `shared/charte/**`) et doit rester vert |
| `shared/charte/README.md` | lignes des deux pas et de la famille `scene`, rôle de `texte`, note, tableau « Scène des jeux » | les personnes ; `DESIGN.md` y renvoie | documentation |

Ceux qui lisent `jetons.json` par `shared/charte/index.js` : `frontend/src/design-system/tokens.js` et `jetonsInterface.js` (couleurs, sombre, statuts, panneau, rayons, ombres, mouvement, `typographie.police`) ; `mobile/src/theme.js` (`main` et C) ; `shared/tokens.js` (lignes) ; `shared/icones/` (applications) ; sur C, `mobile/tailwind.config.js` (couleurs, rayons). **Aucune de ces valeurs ne change** : rien ne bouge à l'écran tant que les lots 2 et 12 n'ont pas lu les jetons nouveaux. La CI (`ci-cd.yml`) lance `generer.mjs --verifier` et `charte.test.js`.

### (e) Tests

Dans `shared/charte/charte.test.js` (133 lignes, environ 175 après) :

- **11.** Les pas du téléphone : `espace-0-5` vaut `0.25rem` et `espace-1-5` vaut `0.75rem` ; aucun des deux n'a le drapeau « site » ni ne sort dans le CSS du site.
- **12.** `texte` vaut `1.0625rem` (17 px), la taille que le lot 12 donne à `text-base` : une valeur changée fait échouer le test.
- **13.** La scène : chaque texte de la scène (`blanc`, `scene-texte-attenue`) a une paire déclarée à 4,5:1 sur chaque fond de la scène (`bleu-nuit`, `scene-collines`, `scene-nuages`) ; la famille `scene` n'a aucun jeton « site » ; un `scene-texte-attenue` trop sombre (copie modifiée de la source, comme le test 2) est refusé par `controlerPaires`.
- Tests 1 à 10 inchangés, verts ; le test 7 prouve que le CSS du site garde ses noms.
- **Morsure** : chaque nouveau test est vu rouge une fois, sur une copie modifiée dans le dossier de la branche (valeur changée, drapeau « site » ajouté, paire retirée), puis remis.
- Relancés : `node shared/charte/generer.mjs --verifier`, `node --test shared/charte/charte.test.js`, `node --test vitrine/tests/jetons.test.js`, `node scripts/verifier-neutre.mjs`.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/charte/jetons.json` | modifié | version 7, note, deux pas, rôle de `texte`, famille `scene`, `paires.scene` | +15 lignes |
| `shared/charte/generer.mjs` | modifié | titre et phrase d'en-tête de la famille `scene` ; titre de la liste de paires `scene` | 185 → environ 190 |
| `shared/charte/index.js` | modifié | export `scene` ; une ligne de l'en-tête | 36 → 38 |
| `shared/charte/charte.test.js` | modifié | tests 11 à 13 | environ 175 |
| `shared/charte/README.md` | régénéré | guide | — |
| `vitrine/src/styles/jetons.css` | régénéré | en-tête version 7 | — |
| `docs/plan/modules/MOB-application.md` | modifié, en fin de session | la ligne MOB-15b | +1 |
| `docs/sessions/2026-12-11-feat-mob-15b-charte-telephone.md` | créé | fiche de session | — |

Non touchés : `mobile/tailwind.config.js` (lot 12), tout `mobile/src/`, `docs/plan/suivi.md`, `shared/couleurs.js`, `contraste.mjs`.

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation, aucun droit. **EP-11** (contraste AA) : les paires de la scène entrent dans le contrôle de la charte. **RI-15** [B] : « une couleur nouvelle passe par la charte ». **EP-19** : le CSS du site ne grossit pas. **EP-18** : sans objet.

## 7 bis. Ce que disent les études

- **M14** (contraste insuffisant chez un concurrent ; « contraste AA vérifié par test ») : appliqué, les couleurs de la scène, jusqu'ici hors charte, sont vérifiées par le test de la charte.
- **M10** (interfaces vieillies ; « charte commune ») : appliqué, le téléphone garde la même échelle que le site, plus deux pas propres, au lieu d'une échelle à part.
- Public : le supérieur d'abord (pilote, bloc D) ; rien n'est propre à un public ou à un pays.

## 8. Ce qui reste aux lots de Cursor (pour la fiche du coordinateur)

- **Lot 12** : `tailwind.config.js` lit `espaces` (dont `espace-0-5` et `espace-1-5`) et `typographie` (`text-base` = `texte`, interligne `interligne-texte`), puis ramène les 346 tailles et 467 pas à l'échelle, avec un test qui refuse une classe hors échelle.
- **Lot 2 (G11-7)** : `sceneDe()` rend les jetons de `scene` pour la couleur par défaut. Avec une couleur d'école, il rapproche du blanc le texte atténué et, s'il le faut, les nuages, jusqu'à 4,5:1 sur le ciel et sur les nuages. Un test vérifie le défaut égal à la charte et plusieurs couleurs d'école valides, dont `#2A679F` et `#0B66D6`.
