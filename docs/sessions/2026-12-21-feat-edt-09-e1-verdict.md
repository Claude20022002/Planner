# Session du 2026-12-21 · EDT-09 (étape 1, lot B) · `feat/edt-09-e1-verdict`

| | |
|---|---|
| Fait par | session Claude « studio » (Claude Opus 5.5), intégratrice de la mission d'équipe « studio de planification » |
| Chantier | EDT (bloc C, la planification et son studio) |
| Dossier de travail | `travaux-planner\edt-09-e1` |
| Dernier commit | voir `git log` : la fiche suit `d48f2577` |

## Objectif de la session

Lot B de la fiche d'équipe (`docs/plan/missions/studio-planification-equipe.md`, branche `doc/coordination-2026-12-14-soir`) : le « plus petit premier pas » du § 9 d'EDT-09, puis `semaine.js` et le banc, jusqu'au rendez-vous R-B1. Fichiers nouveaux seulement : `affectationRules.js` et `seances.js` restent au lot A (EDT-03, Codex).

## Plan

[EDT-09](../conception/emploi-du-temps/edt-09-studio-planification.md), § 5 et § 9 (étape 1 et plus petit premier pas), et [avenant nOS](../conception/emploi-du-temps/edt-09-avenant-nos.md), § 9. Visas du chef du 21 déc. vers 19 h 30 (« tels quels ») ; la PR #588 les inscrit dans les en-têtes.

## Fait

- `8bba30c1` : tests de caractérisation de `validerAffectation` pour `conflit_salle`, `conflit_enseignant` et `conflit_groupe` (18 scénarios : un cas qui déclenche et un cas voisin qui ne déclenche pas pour chaque code, plus la hiérarchie promotion, TD et TP, les co-enseignants, la mutualisation, les réservations et examens, la séance elle-même, les statuts annulé et reporté) ; module pur `shared/planning/verdict/` (`jeu.js`, `conflits.js`, `index.js`) ; test de parité (mêmes codes, mêmes références, même ordre, groupes liés identiques à `groupes.js`, aucune lecture de base).
- `d48f2577` : `backend/services/planning/studio/semaine.js` (jeu de la semaine de l'école : identifiants, horaires avec le Ramadan, numéro de version, ni nom ni coordonnée ni libellé ; partie pure `construireJeu`) et ses tests ; banc `bench/studio/` (école fictive à graine fixe, poids et temps), mesures et seuils proposés dans `bench/studio/mesures.md`, avec la règle des 50 ms par tâche du guide Modern Web Guidance (`break-up-long-tasks`).

Aucun fichier existant modifié (`git diff --stat 9db1be7d HEAD` hors des dossiers du lot : vide).

## Vérifié

- `backend/tests/studio-planification` : **57 tests verts sur 57** (caractérisation 17, parité et module 32, semaine 8).
- **Les tests mordent** : `seChevauchent` changé de `<` en `<=` dans une copie locale de `affectationRules.js` (restaurée, jamais commitée) fait échouer 2 tests de caractérisation ; la hiérarchie des groupes retirée du module fait échouer 2 tests de parité.
- Lint du serveur (`eslint services/planning/studio tests/studio-planification`) : propre. Lignes de 160 caractères au plus. `verifier-sensible` : propre aux deux commits.
- Suite unitaire complète du serveur : 1 256 tests verts ; **7 suites ne se chargent pas** sur ce poste (`Cannot find module '@aws-sdk/client-s3'`) : les `node_modules` partagés par jonction avec le dépôt principal sont plus anciens que le `package.json` de `origin/main`. Sans lien avec le lot ; la CI (`npm ci`) n'est pas concernée.
- Banc (`node bench/studio/verdict.mjs`) : verdict d'un créneau à 0,76 ms au 95ᵉ centile à 12 000 étudiants, grille complète à 17,7 ms ; jeu de 37 Kio compressé. Détail dans `bench/studio/mesures.md`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Les seuils de l'étape 1 (grille complète, ouverture, poids compressé 100 Kio, poids brut 1 Mio) | ceux du tableau de `bench/studio/mesures.md` | au coordinateur (réversible, dans le module) |
| 2 | L'indicateur « modifiable » par séance (question 19 du plan) n'est pas dans le jeu | l'ajouter à l'étape 3, où il sert (geste refusé) ; il demande l'appel, les demandes de report et la portée d'ADM-01 | au coordinateur |
| 3 | Le jeu couvre toute l'école pour la semaine | garder tant que le poids reste sous le seuil ; chargement par vue au-delà | au coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 → étape 1 en cours (premier pas et banc faits ; restent les autres codes et la refonte de `validerAffectation`, après la fusion d'EDT-03).
- Chantier EDT : lot A (EDT-03) chez Codex.

## Reste à faire, dans l'ordre

1. Relecture croisée de Cursor, puis du coordinateur (R-B1).
2. Lot C : IAG-02, étape 1, branche `feat/iag-02-i1-contrat-donnees`, dossier `travaux-planner\iag-02-i1`.
3. Après la fusion d'EDT-03 : refaire la caractérisation sur `main`, l'étendre à tous les codes de `validerAffectation`, puis la refonte qui la fait appeler le module ; refaire la série du banc.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-e1" push -u origin feat/edt-09-e1-verdict
gh pr create --repo Claude20022002/Planner --base main --head feat/edt-09-e1-verdict --title "EDT-09 étape 1 : caractérisation des conflits, module partagé du verdict, jeu de la semaine et banc" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09, étape 1 (lot B de la mission d'équipe « studio de planification »), sur la branche
feat/edt-09-e1-verdict, dans le dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-e1.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/equipe.md, la fiche d'équipe
(git show origin/doc/coordination-2026-12-14-soir:docs/plan/missions/studio-planification-equipe.md),
le plan docs/conception/emploi-du-temps/edt-09-studio-planification.md (§ 5, § 9) et cette fiche
(docs/sessions/2026-12-21-feat-edt-09-e1-verdict.md).
Fait : caractérisation des trois conflits (verte sur le code actuel), module shared/planning/verdict et parité,
studio/semaine.js, banc bench/studio et mesures.
Reste : relecture R-B1 ; après la fusion d'EDT-03, les autres codes et la refonte de validerAffectation.
Questions en attente : seuils de l'étape 1, indicateur « modifiable », jeu de toute l'école (fiche, § Questions).
Règles : affectationRules.js et seances.js appartiennent au lot A jusqu'à la fusion d'EDT-03 ; fichiers du lot seulement ;
pas de push ; aucun co-auteur ; suivi.md non modifié.
```
