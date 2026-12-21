# Session · coordination du 5 déc. 2026 (soir, de 19 h à 20 h 05, heure du poste)

| | |
|---|---|
| Branche | `doc/etude-planificateurs` (PR #345), dossier `..\travaux-planner\etude-planificateurs` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `fin-de-session`), désigné par le chef |
| Modèle | Claude Opus 5.5 |
| Consigne du chef en cours | « Continue à faire travailler tous les agents, dès qu'ils terminent tu vérifies et ajoutes les tâches » ; « tout le projet doit avancer en parallèle (vitrine, application, etc.) » ; il est en déplacement |

## Fait (commits de la branche, tous poussés)

- `e6e6c230` CX-30 : plan validé par le coordinateur.
- `5d1dba54` suivi : MOT-16a étape 3 acceptée, CX-30 en code, mission EDT-02 (`docs/plan/missions/edt-02.md`).
- `5a23931a` suivi : VIT-29b et 29c (CSP vérifiée, poids à reprendre), plan de MOB-09 relu.
- `9a397aed` décisions : réponses du chef sur MOT-16a (question 3, E2-1, E4-6) ; plan de l'étape 4 (ITC 2019) validé, E4-8 corrigée.
- `7e39636f` décisions du chef : règles d'interface obligatoires, EDT-09 reste à RLufwa, Codex sur COU-05 et COU-04.
- `a45b1f9b` suivi : CX-30 acceptée, VIT-29b et 29c prêtes, COU-02 lot a et COU-05 lancés.
- `983c03c0` **étude 18** (`docs/etude-marche/18-regles-interface.md`, 312 lignes) et **règle d'interface** (`docs/plan/regles-interface.md`, RI-01 à RI-59, grille de 14 questions), écrites par un agent de recherche à la demande du chef.
- `49797ba1` règles **validées par le chef** : ligne au point 8 d'`AGENTS.md`, contrôle n° 13 du skill `relecture-branche` ; UIX-12 (DESIGN.md réduit à un renvoi) ; cinq choix du studio EDT-09 ; **COU-05 visé**, migration **0102** réservée.
- `e5c136bd` fiche de mission de RLufwa à jour.

Hors de cette branche, poussé par le coordinateur : `etude/mot-14-cpsat-declarees` (`349a8b5d`, CX-30), `feat/vit-29b-captures` (`528e1e75`, #370), `feat/vit-29c-captures-pages` (`c9706ac0`, #374), `feat/cou-05-vu` (`83fab3c1`, plan de Codex). Dossiers créés depuis `origin/main` : `edt-02-horaires-saisonniers`, `cou-05-vu`, `cou-04-questions-classe`.

## Vérifié

- **MOT-16a étape 3** (`0063faad`) : `pytest bench/public bench/field bench/verifier` : 204 réussis (avec `--basetemp` dans le bloc-notes : sinon 31 erreurs de droits sur le dossier temporaire du poste, sans rapport avec le code) ; un mutant qui retire le lien de l'ombre (`xhstt_conversion.py:130`) fait échouer `test_lecon_d_ombre_par_salle_en_plus_e3_11`.
- **CX-30** : 55 tests de `test_cpsat_declarees.py` réussis en 117 s ; mon mutant (`compte <= limite + 1`, `regles_declarees.py:59`) fait échouer deux tests. Cru sur parole : 911 tests du banc complet, 7 mutants, empreintes inchangées, mesure locale (rapport de Codex).
- **VIT-29b et 29c** : construction, `images-data.rendu.cjs`, 104 et 110 rendus, `test:poids` (plus lourde 200 216 et 201 210 octets, seuil 204 800), 57 pages décodées sous la CSP avec Chromium (`decoder-images.cjs` du bloc-notes, Playwright pris dans `..\cou-12-annonces-enseignants\frontend\node_modules\playwright`). CI : #370 verte ; #374 avait un contrôle en attente à 20 h 05.
- Règle d'interface : relue en entier ; la commande citée par RI-15 existe ; `verifier-neutre` passe ; domaine de l'école pilote retiré de l'étude.
- **Pas relu** : le lot a de COU-02 (Cursor, livré à 20 h 02) ; le plan de MOB-09 au-delà du texte (pas de pdf.js 3.11 sur le poste pour vérifier `</script`).

## Écarts

- Message direct à « Claude n° 2 » envoyé par erreur à la session `plan-b-projet-pacte-38` (ancienne coordination) : Claude n° 2 tourne sur le second abonnement et n'apparaît pas dans `ListAgents`. On lui écrit **par fichier** à la racine de `boites\claude-2\`.
- Import du bundle CX-30 fait avec `git reset --hard` au lieu de `--mixed` : les fichiers modifiés du dossier étaient ceux du bundle, rien de perdu.
- Mes horodatages de messages (19 h 40, 19 h 45, 20 h) sont en avance de 15 à 20 min sur l'horloge du poste.

## Questions en attente

- **Chef** : (1) déposer les 36 fichiers d'ITC 2019 dans `..\instances-publiques\itc2019\` (étape 4a de MOT-16a) ; (2) ouvrir une session neuve pour EDT-02 (Claude n° 2 l'a refusée dans la sienne, AGENTS.md point 13) ; (3) supprimer ou non les anciens conteneurs MySQL (nuit, marge, qua13), qui bloquent la recette Docker de CX-29 par le garde-mémoire du banc ; (4) intégrer `etude/mot-14-cpsat-declarees` dans `etude/mot-14-banc-solveur` (avance rapide) ; (5) pousser `feat/mot-16a-jeux-publics` (commits `0c60a8b0`, `1a0ed0bf` de Claude n° 2) ; (6) transmettre à RLufwa son prompt (`docs/plan/missions/rlufwa.md`) ; (7) lancer MySQL de test pour la suite d'intégration du lot a de COU-02 (port 3307), ou la laisser à la CI.
- **Whissy** : n'a rangé aucun message de sa boîte depuis 14 h 32 ; plan de MOB-09 (`8011dc07`) relu, deux remarques (`</script` dans le texte inséré, test des empreintes en CI) ; question de produit de MOB-07 attendue.
- **Alexis** : aucun commit depuis 16 h 25 ; messages non rangés ; suite : découper `Dossiers.jsx` (#269), STA-03, QUA-02, BIB-11.

## Reste à faire, dans l'ordre

1. **Relire le lot a de COU-02** (`feat/cou-02-devoirs` : `138b4841`, `9cc287d6`, `bd9cb259` ; rapport `boites\cursor\sortie\2026-12-05-2002-cou-02-lot-a.md`) : sécurité (404, signatures, taille), migration 0101, contrôle n° 13 si un écran est touché ; pousser si prête ; puis lancer Cursor sur le lot b (écrans) ou, en attendant, sur UIX-12.
2. **Codex** : limite d'usage jusqu'à 21 h 46. Son message COU-04 est rangé, le plan **n'est pas livré** (le dossier `cou-04-questions-classe` est vide de commits). Renvoyer `C:\Users\clusa\AppData\Local\Temp\claude\s\352717600309\scratchpad\codex-cou04-plan.md` (ou le réécrire) après 21 h 46. Ensuite : remplir la ligne « Validé » de COU-05 (visa du chef du 5 déc. soir) sur `feat/cou-05-vu`, dans un commit seul.
3. Après la fusion de #375 : code d'EDT-03 et d'EDT-01 à Codex. Après #368 : première livraison de VIT-28 à Cursor.
4. CI de #374 à revoir ; ordre de fusion à redonner au chef : #345, puis #376, #368, #377, #229, #265 ; puis #367, #371, #375, #380 ; puis #370, #374 ; au chef : #230 (migration 0083), #366 (essai sur téléphone).
5. Recette Docker de CX-29 dès que la mémoire le permet, puis les deux questions E6 de Codex au chef (gel des seuils ; compteur de mouvements du noyau « indisponible »).
6. Claude n° 2 : étape 4a dès le dépôt des fichiers d'ITC 2019 ; retour XHSTT d'une solution complète avec ombres à l'étape 5.
7. UIX-12 (DESIGN.md) au premier agent libre ; appliquer le contrôle n° 13 à toute PR d'écran.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, fin-de-session).
Le chef (Claude20022002) est en déplacement : il a demandé de faire travailler tous les agents en parallèle,
de vérifier chaque livraison et de donner la tâche suivante dès qu'un agent finit.
Tu peux pousser tes branches et celles que tu relèves, jamais main ni --force ; la fusion reste au chef.
Lance boites\envoyer.ps1 depuis PowerShell 7 seulement, message par -Fichier (jamais -Message par Start-Process).
Claude n° 2 se joint par fichier à la racine de ..\travaux-planner\boites\claude-2\ (pas par message direct).
Pas de code hors d'un plan validé ; décisions simples par toi, dans decisions.md (« (coordinateur) ») ;
le reste au chef par l'outil de questions. Rien de publié en ligne ; jamais Claude en co-auteur.

Lis d'abord : AGENTS.md (point 8 : règles d'interface), docs/plan/regles-interface.md (validées le 5 déc.,
contrôle n° 13 de relecture), puis sur origin/doc/etude-planificateurs : docs/plan/suivi.md (tableau
« Missions en cours »), la fin de docs/plan/decisions.md, et la fiche
docs/sessions/2026-12-05-doc-etude-planificateurs-2.md (§ « Reste à faire » et « Questions en attente »).
Relève ensuite les boîtes (..\travaux-planner\boites\<codex, cursor, claude-2, whissy, alexis>\sortie)
et l'état des agents : pwsh -NoProfile -File ..\travaux-planner\boites\envoyer.ps1 -Etat.

Premier travail : relire le lot a de COU-02 (feat/cou-02-devoirs, rapport 2026-12-05-2002-cou-02-lot-a.md),
puis renvoyer à Codex le plan de COU-04 (limite d'usage levée à 21 h 46) et remplir la ligne « Validé » de COU-05.
```
