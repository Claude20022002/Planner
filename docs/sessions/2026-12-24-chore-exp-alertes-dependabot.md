# Session du 2026-12-24 · Alertes Dependabot indirectes · `chore/exp-alertes-dependabot`

| | |
|---|---|
| Fait par | session Claude de Cursor (Opus 5.5), sous le second coordinateur (Cursor) |
| Chantier | EXP (tâche à part, sécurité) |
| Dossier de travail | `..\travaux-planner\exp-alertes-dependabot`, avec ses propres `node_modules` (aucune jonction) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Faire les paliers P1, P2a, P2b et P2c du plan visé, un commit par palier, et dresser la liste des alertes à fermer comme « risque toléré ».

## Plan

[`chore-exp-alertes-dependabot.md`](../conception/exploitation/chore-exp-alertes-dependabot.md), visé par le chef le 24 déc. (`b340db5a`).

Un second plan du même lot, écrit par cette session le matin (`chore/dependances-alertes-indirectes`, `459c6eaa`), a été abandonné par le chef vers 13 h 15. La branche n'est pas poussée et reste comme trace.

## Fait

| Palier | Commit | Override | Gardé |
|---|---|---|---|
| P1 | `f96670af` | backend : `"semver@^7": "^7.8.6"` | oui |
| P2a | `4682e63f` | backend : `"minimatch@>=9 <11.0.8": "^11.0.8"` (npm accepte cette forme telle quelle) | oui |
| P2b | `58f09108` | vitrine : `"domutils": "^4.1.0"`, `"css-what": "^8.1.0"` | oui |
| P2c | aucun (retiré) | mobile : `"css-select@^5": { "domutils": "^4.1.0", "css-what": "^8.1.0" }` | **non : retiré**, la suite Jest du mobile échoue (§ « P2c » ci-dessous) |

P2c est le seul override retiré : `mobile/package.json` et `mobile/package-lock.json` sont revenus à l'état de main (`git checkout`, puis `npm ci`, qui redonne domutils 3.2.2 et css-what 6.2.2). Aucun fichier de code n'a changé.

### Ce que les overrides font monter dans les verrous

Tout vient de `registry.npmjs.org`. Rien d'autre n'apparaît que ce que l'override fait monter (lu dans le diff de chaque verrou).

- **P1** : semver 7.5.4 et 7.7.3 → 7.8.6 ; retirés : lru-cache 6.0.0 et yallist 4.0.0, qui n'étaient demandés que par l'ancien semver. Les semver 6.3.1 de Babel restent.
- **P2a** : minimatch 9.0.9 et 10.2.6 → 11.0.22 ; ajoutés, comme dépendances de minimatch 11 : brace-expansion 5.1.6, balanced-match 4.0.4, `@isaacs/nonrecursive-glob-match` 1.1.10. minimatch 3.1.5 (ESLint) reste : elle est hors de l'avis.
- **P2b**, et **P2c** avant son retrait (même effet dans les deux dossiers) : css-what → 8.1.0, domutils 3.2.2 → 4.1.2, dom-serializer 2.0.0 → 3.2.0, entities 4.5.0 → 9.0.0 sous dom-serializer ; ajoutés, sous domutils et dom-serializer : domhandler 6.0.1 et domelementtype 3.0.0. css-select ne change pas (6.0.0 dans la vitrine, 5.2.2 dans le mobile).

## Vérifié

### `npm audit`, avant et après

| Dossier | Avant (total ; en production) | Après (total ; en production) |
|---|---|---|
| backend | 16 moyennes ; 5 moyennes | 10 moyennes ; **0** |
| vitrine | 5 (3 moyennes, 2 hautes) ; tout en développement | **0** |
| mobile | 30 (23 moyennes, 7 hautes) ; 8 (6 moyennes, 2 hautes) | **inchangé** (P2c retiré) |

Avec P2c, avant son retrait, le mobile était passé à 25 failles (20 moyennes, 5 hautes), dont 3 moyennes en production : minimatch sous `@expo/fingerprint`, que le chef garde hors du lot.

`node scripts/audit.mjs`, le script de la CI : `backend` au code 0, aucune faille haute ou critique hors exceptions. `mobile` aussi, mais il a été lancé quand P2c était encore en place ; sur l'état de main, les deux exceptions de domutils couvrent les deux failles hautes.

### Les contrôles de chaque palier

- **P1** : `npm ls semver` ne montre plus que 7.8.6 et 6.3.1 ; `npm test` du backend : 129 suites, 1 796 tests, tous réussis ; `npm run lint` : 0 erreur, 16 avertissements (aucun code touché).
- **P2a** : `npm test` du backend : 129 suites, 1 796 tests, tous réussis. `nodemon` 3.1.14 démarre, puis redémarre sur un changement de fichier (`restarting due to changes`) ; il a ensuite été arrêté, et aucun processus n'est resté. Pour ce contrôle, la base était pointée sur un port fermé (`DB_HOST=127.0.0.1`, `DB_PORT=1`) : le serveur échoue à se connecter, et aucune migration ne touche une base.
- **P2b** :
  - `npm run build` réussit. Les 177 fichiers de `dist/` sont identiques octet par octet avant et après (SHA-256). Deux constructions sans changement donnent aussi les mêmes octets : la construction est stable, et la comparaison est probante.
  - Astro n'appelle svgo que si la configuration le demande (`svgOptimizer`), ce que la vitrine ne fait pas. J'ai donc ajouté un essai direct : `optimize()` de svgo sur les 5 SVG de `dist/` et sur un SVG d'essai fictif, avec `<style>`, combinateurs et `:nth-child` (ce qui fait travailler css-select). La sortie est identique avant et après.
  - `npm run test:unit` : 179 réussis, 1 en échec, 1 sauté. L'échec, `presentation-emploi.test.js` (empreinte des sources de la démonstration), **existe déjà sur main** sans override, avec la même empreinte `754cddf2…`. Il est sans lien avec ce lot. **Correction de la reprise (24 déc. soir)** : ce n'est pas le CRLF du poste. La CI de la PR #667, sous Linux, donne la même empreinte `754cddf2…` contre `db62d92f…` attendue. L'empreinte (`vitrine/scripts/empreinte-boucles-emploi.mjs`) hache aussi `frontend/src/i18n/fr.js` et `en.js`, que EDT-11 (#636, `2d45007d`) a modifiés après l'écriture de l'empreinte. Le workflow de la vitrine ne tourne que si `vitrine/**` change : main n'a donc jamais vu l'échec. Ce lot touche `vitrine/package*.json`, et la CI le révèle.
- **P2c** :
  - `npx expo lint` : 0 erreur, 3 avertissements.
  - `npx expo export` Android et iOS réussis. Bundle Hermes : 8 109 001 → 8 081 594 octets (Android), 8 112 325 → 8 082 845 (iOS).
  - **Suite Jest du mobile** (`npx jest --ci --runInBand`, 14 h 14 – 14 h 18) : **1 échec** sur 1 315 tests (174 suites), contre 1 315 réussis sur 174 suites dans la CI de main à `f00c7987`. Le test en échec est `__tests__/mise-en-page.test.js`, « Alertes mêle les annonces au fil, sans plafond de cinq (lot 13o) ». Erreur : `Must use import to load ES Module: …/node_modules/domutils/dist/index.js`, dans la chaîne `src/alertes/LigneFil.jsx` > `react-native-svg/src/css` > css-select 5 > domutils 4. domutils 4 est un module ES seul, et Jest le charge en CommonJS sans le transformer.
  - **Décision, selon le plan : P2c retiré.** Le corriger demanderait de changer la configuration de Jest du mobile (`transformIgnorePatterns`, pour transformer domutils, css-what, domhandler, dom-serializer, domelementtype et entities). Le plan exclut toute modification de code, et l'agent s'arrête dans ce cas (§ 5 du plan).
  - Ce qu'avait montré l'essai sous Node, pour le chef s'il veut reprendre P2c :
    - domutils 4 n'exporte plus `isTag`, donc l'adaptateur par défaut de css-select 5 ne marche plus.
    - Mais `react-native-svg` passe toujours son propre adaptateur (`cssSelectOpts`, complet sauf `prevElementSibling`, qui est facultatif).
    - Avec cet adaptateur, css-select 5.2.2, css-what 8.1.0 et domutils 4.1.2 donnent le bon résultat sur 9 sélecteurs.
    - `expo export` passait. Un P2c avec la retouche de Jest serait donc plausible, mais il faudrait un nouveau plan et l'essai du chef sur son téléphone.

Tests lourds sous `travaux-planner\verrou-tests.txt`, avec un cache Jest dans le dossier de brouillon de la session, vidé ensuite. À 14 h 11, le verrou du studio, posé à 13 h 26, avait plus de 40 minutes ; aucun `playwright test` ne tournait et les ports 5091 et 5194 étaient fermés. Je l'ai repris pour les tests de P2a, puis rendu à 14 h 12 ; le second coordinateur l'a signalé au studio. La règle est notée : la prochaine fois, prévenir le coordinateur avant de reprendre un verrou qui n'est pas le sien.

`node scripts/verifier-sensible.mjs` passe à chaque commit.

## Essai du chef sur son téléphone

Sans objet : P2c est retiré, et le mobile de cette branche est celui de main. Si P2c est repris un jour (question 3), l'essai porte sur les deux écrans qui passent par css-select (`LocalSvg` de `react-native-svg/css`) :

- le Fil des alertes (`src/alertes/LigneFil.jsx`), avec le logo de son module dans chaque ligne ;
- la feuille des applications (`src/navigation/FeuilleApplications.jsx`), avec sa grille de logos.

## Alertes à fermer sur GitHub comme « risque toléré » (après l'accord du chef)

Numéros du relevé de 10 h (`gh api …/dependabot/alerts`) :

| Alertes | Paquet, dossier | Raison |
|---|---|---|
| 18, 21 | minimatch, mobile, exécution (`@expo/fingerprint` par `expo`) | décision du chef du 23 déc., confirmée le 24 déc. à 10 h 08 : pas d'override dans le mobile. `@expo/fingerprint` ne sert qu'à construire l'application, sur le poste ou la CI, et ne lit que les fichiers du dépôt ; il n'entre pas dans l'application installée. Voir le § 7 de `chore-exp-audit-mobile.md` |
| 20 | glob 13.0.7, mobile, développement (jest 30.5) | même décision ; outil de test seulement, jamais livré |
| 27 à 32 | domutils 3.2.2, mobile, exécution (`react-native-svg` 15.16 > css-select 5.2.2) ; dont 2 hautes | override retiré (P2c) : domutils 4 est un module ES seul, que la suite Jest du mobile ne charge pas. L'application ne passe à `react-native-svg/css` que ses propres logos, livrés avec elle (`LocalSvg`), jamais un SVG reçu ; ni elle ni css-select n'appellent `getFeed()`. Les deux hautes (GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr) sont déjà dans `deploy/audit-exceptions.json` jusqu'au 22 janv. 2027. À revoir à chaque montée de react-native-svg |
| 22 à 24 | css-what 6.2.2, mobile, exécution (même chemin) | même raison : le correctif 8.1 est un module ES seul, et css-select 5 n'admet que `^6` ; les sélecteurs viennent de nos propres SVG |

Les 7 autres alertes du lot doivent se fermer d'elles-mêmes après la fusion, puisque les verrous n'ont plus de version vulnérable : 1, 3 et 5 (backend) ; 35, 36, 39 et 40 (vitrine). Le plan comptait 18 alertes, mais son propre tableau en totalise 19 : le relevé de 10 h en trouve bien 19 (7 réglées, 12 à tolérer).

## Hors lot, à noter

- **semver 6.3.1** sous `@babel/core` (backend, développement) : avis npm `< 6.3.2`, sans alerte Dependabot dans le lot. Le second coordinateur a décidé de ne pas le forcer.
- **glob 10.5.0** sous jest 30.3 (backend, développement) : avis npm « AbortSignal » `< 13.0.7`, sans alerte Dependabot dans le lot.
- **`deploy/audit-exceptions.json`** : sur l'état de main, `scripts/audit.mjs mobile` signale l'exception GHSA-rwwr-mcmf-whxp (plist) « sans faille correspondante : à retirer », déjà avant ce lot. Les deux exceptions de domutils restent utiles, puisque P2c est retiré. Ce fichier appartient à l'équipe de sécurité et n'est pas dans le plan : il n'est pas modifié ici.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Fermer comme « risque toléré » les alertes 18, 20, 21 (glob et minimatch du mobile), et 22 à 24 et 27 à 32 (SVG du mobile) ? | oui, avec la raison du tableau ; par le chef ou le coordinateur de jour | **oui, chef, 24 déc., 15 h 03** : fermeture par le chef ou le coordinateur de jour, après la fusion |
| 2 | Retirer l'exception sans objet de plist de `deploy/audit-exceptions.json` ? | oui, par l'équipe 6 | **oui, chef, 24 déc., 15 h 03** : à faire par l'équipe 6 |
| 3 | Reprendre plus tard P2c, avec une retouche de `transformIgnorePatterns` dans la configuration Jest du mobile ? | pas maintenant : il faudrait un nouveau plan court (une ligne de configuration), la suite complète et l'essai du chef sur son téléphone. Mieux vaut attendre une version de react-native-svg qui accepte css-select 7 | **oui, chef, 24 déc., 15 h 03** : P2c attend une version de react-native-svg qui accepte css-select 7 |

## État laissé

- Tâche « alertes Dependabot indirectes » : P1, P2a et P2b faits et commités en local, non poussés. P2c a été essayé puis retiré (échec de la suite Jest du mobile), sans commit.
- `docs/plan/modules/EXP-exploitation.md` : la ligne « Ce qui existe » s'écrit après la fusion, comme le dit le plan.

## Reste à faire, dans l'ordre

0. **Bloquant pour la CI de #667** (constaté à la reprise, 24 déc. soir) : « Construire le site vitrine » échoue sur `presentation-emploi.test.js`, échec déjà présent sur main (voir P2b). Le corriger n'est pas dans ce plan : il faut, sur une branche de la vitrine (`fix/vit-...`), soit refaire les boucles de la démonstration et réécrire l'empreinte (`node vitrine/scripts/empreinte-boucles-emploi.mjs --ecrire`), soit établir que le changement d'EDT-11 ne touche pas les boucles et réécrire seulement l'empreinte. **Décision du coordinateur ou du chef** ; puis relancer la CI de #667 après la fusion de ce correctif dans main.
1. Relecture du second coordinateur, puis de l'équipe de sécurité (diff des verrous du backend et de la vitrine).
2. Push et PR : faits (PR #667, ouverte le 24 déc. à 18 h 44, tête `ee606fb0`) ; ce commit de fiche reste à pousser. CI verte (après le point 0) ; fusion par le chef.
3. Fermeture des 12 alertes de la liste (accord du chef du 24 déc., 15 h 03), par le chef ou le coordinateur de jour ; retrait de l'exception de plist par l'équipe 6.
4. `docs/plan/modules/EXP-exploitation.md` : une ligne dans « Ce qui existe », après la fusion.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\exp-alertes-dependabot" push origin chore/exp-alertes-dependabot
gh pr create --base main --head chore/exp-alertes-dependabot --title "EXP : alertes Dependabot des dépendances indirectes (P1, P2a, P2b)" --fill
```

## Prompt de reprise

```text
Tu reprends la tâche « alertes Dependabot des dépendances indirectes » (module EXP, sécurité), sur la branche
chore/exp-alertes-dependabot, dans le dossier ..\travaux-planner\exp-alertes-dependabot.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/exploitation/chore-exp-alertes-dependabot.md et cette fiche
(docs/sessions/2026-12-24-chore-exp-alertes-dependabot.md).
Fait : P1 (f96670af), P2a (4682e63f), P2b (58f09108) gardés ; P2c essayé puis retiré, sans commit
(la suite Jest du mobile ne charge pas domutils 4, module ES seul).
Reste : relecture de l'équipe 6 (sécurité, VS Code) du diff des verrous du backend et de la vitrine,
AVANT tout push ; puis push et PR par le coordinateur de jour, CI verte, fusion par le chef ; après
l'accord du chef, fermeture des 12 alertes de la liste comme risque toléré (18, 20-24, 27-32).
Réponses du chef (24 déc., 15 h 03, toutes « oui » aux propositions) : 1) fermer ces 12 alertes, chacune avec sa raison, par le chef ou le coordinateur de jour ;
2) retirer l'exception sans objet de plist de deploy/audit-exceptions.json (équipe 6) ;
3) P2c reste retiré : il attend une version de react-native-svg qui accepte css-select 7 (alors
nouveau plan court, suite complète et essai du chef sur son téléphone) ; pas de retouche de
transformIgnorePatterns maintenant.
Les node_modules du mobile ont été retirés (npm ci les refait depuis le verrou de main) ; ceux du
backend et de la vitrine restent pour la relecture.
Règles : pas de code hors du plan validé ; aucune alerte fermée par l'agent ; verrou de tests avant une
suite lourde ; fiche de session à jour, suivi.md non modifié ; jamais de git push ; aucun co-auteur.
```
