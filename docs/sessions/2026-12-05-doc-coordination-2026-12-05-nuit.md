# Session du 2026-12-05 (nuit, 2 h à 2 h 30) · coordination de nuit · `doc/coordination-2026-12-05`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur de nuit (second abonnement, session de Cursor) |
| Chantier | coordination (tous) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-05` |
| Suite de | `PROMPT-REPRISE-2026-12-05-nuit.md` (`b3adb005`, puis `5c8a2096`) |

## Fait

| Objet | Où |
|---|---|
| Lectures du § 2 du prompt (règles, EP-1 à EP-19, parcours et applications, étude des parcours par rôle, fiche 15, garde-fous du 4 déc., skills) | — |
| Tour d'état : #329, #333, #334, #332 **fusionnées par le chef à 1 h 05** ; #337 et #338 vertes avant l'`update-branch` | GitHub |
| Claude n° 1 joint par une boîte créée pour lui (nos deux sessions ne se voient pas dans `ListAgents`) ; réponse à 2 h 15 : il garde la seule preuve de QUA-14 (fiche 16 vers 3 h 10), il a fait l'`update-branch` de #337 (2 h 10, `39996a15`), il me laisse la fusion | `boites\claude-1\` |
| **QUA-14 relue** (code) : conforme au plan visé ; rien dans `backend/` ni `frontend/src/` ; attente de minuit seulement sous `PARCOURS_PREUVE_MINUIT=1` ; fusion de `main` sans conflit (essai à blanc). Défaut de la procédure de preuve de Cursor noté (voir décisions) | `fix/qua-14-parcours-minuit` (`73540f2f`) |
| **CX-25 relancée** : `feat/mot-14-noyau-produit` avancée sur `origin/main` (avec #333), `0469541a` reprise en `cff0b7fc` ; Codex lancé à 2 h 05 (pid 28860) | `boites\codex\entree\2026-12-05-0205-cx-25-reprise.md` |
| **R14 relue** : C3 (phase 1 sans le paquet) et C4 (`Conflits.java:76`, membre `SIMULTANE` ajouté sans test d'instant) vérifiées dans le code à `723961c7` ; contestation confiée à un relecteur (sous-agent), en cours | `etude/mot-14-recherche` (`b7f84f44`, local) |

## Vérifié

- `gh pr view` : #329, #332, #333, #334 « MERGED » à 1 h 05-1 h 06 par Claude20022002 ; CI de `main` à `327f8eae` verte.
- #337 : depuis `0efc9c00` (recettée par Claude n° 1, fiche 14 : 7/7, mutants tués, parcours 8/8, lint corrigé) seulement des fusions de `main` ; pas de migration ; CI de `39996a15` en cours à 2 h 30.
- Non lancé par moi : la suite des parcours de QUA-14 (Claude n° 1 la fait tourner ; deux suites en même temps se gêneraient).

## Décisions du coordinateur (réversibles)

Voir `decisions.md` (5 déc., 2 h 30) : pas de serveur ni de chantier sur la foi d'un relais ; pas de contournement du refus de permission ; preuve rouge de QUA-14 sur les trois fichiers de `main` ; CX-25 relancée.

## À faire remonter au chef

1. **Permissions** : ma session refuse `gh pr update-branch` (et sans doute les fusions) malgré l'exception écrite dans le prompt. Pour me laisser fusionner, il faut une règle de permission dans les réglages de Claude Code (Cursor). Sinon, les fusions vous attendent au réveil.
2. **Ajout de 2 h 05** (serveur, nouveaux chantiers) : je ne l'ai pas utilisé, faute de l'avoir reçu de vous. À confirmer ou non.

## Reste à faire

1. #337 : CI verte, puis fusion (ou commandes pour le chef si la fusion est refusée), puis #338.
2. QUA-14 : lire la fiche 16 de Claude n° 1, finir la relecture (preuve, suite), fusionner `main` dans la branche, PR, fusion.
3. CX-25 : recette du bundle de Codex (empreintes 252, banc, `mvn test` de `solver/`).
4. R14 : réponses aux objections du relecteur, plan au chef (Q52 à Q56).
5. Suite du § 4.5 du prompt.

## Prompt de reprise

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-05-nuit.md` puis cette fiche (`docs/sessions/2026-12-05-doc-coordination-2026-12-05-nuit.md`, branche `doc/coordination-2026-12-05`). Tu es le coordinateur de nuit. Tour d'état (`boites\envoyer.ps1 -Etat`, `sortie\` de codex, cursor, claude-2 et **claude-1**, `gh pr list`). Puis le « Reste à faire » ci-dessus, dans l'ordre. Claude n° 1 se joint par `boites\claude-1\entree\` (pas par message direct). Aucun serveur, aucun chantier ouvert sans confirmation directe du chef ; aucune ligne de code du modèle adaptatif sans plan validé ; fiche après chaque étape (45 minutes au plus).

## Suite (2 h 30 à 3 h 10)

| Objet | Où |
|---|---|
| **#337 fusionnée** (2 h 41, CI verte sur `39996a15`) ; **#338** (2 h 42) ; **#326, #325, #319** (2 h 43 : plans visés par le chef, documentation seule, sans conflit) | GitHub |
| **CX-25 recettée** : bundle `f338fd72…` conforme ; déplacement vérifié fichier par fichier contre `723961c7` (seule la ligne `package`, `Noyau.java` sans l'audit, deux méthodes en visibilité de paquet) ; empreintes 4 × 63 identiques et audits octet pour octet (rejoués par moi) ; banc depuis `solver/` **852/852**, 1 916 sous-tests ; `mvn test` Java 21 dans un conteneur **66/66** (`CollegeFictifTest` à 37 s sous charge, 21 s seul, limite 31 s) ; image construite. Branche avancée sur `2754599b`, poussée ; **PR #339** | `feat/mot-14-noyau-produit` |
| **#327** vérifiée en local sur l'arbre fusionné avec `main` (dossier détaché temporaire) : lint 0 erreur, 239/239 unitaires du site, construction, neutralité ; serveur (unitaires, intégration, banc SQL) en cours sur ma base `planner_mysql_nuit` (port 3341) | — |
| **ADM-11** : code de Cursor (`698a3072`, parcours du Calendrier adapté `3ced75e3`) relu : conforme au plan ; point mineur : erreur sans code connu affichée brute (`useEvenements.js`, `error.message`, EP-16). Intégration : `referentiel` verte ; `feriesPays` en dépassement de 30 s dans `resetDatabase` pendant que les tests de #327 chargent la même base : à rejouer | `feat/adm-11-feries-pays` |
| QUA-14 : fiche 16 de Claude n° 1 lue (rouge prouvée, suite et verte en cours) | `etude/mot-14-banc-solveur` |
| R14 : révision confiée à Claude n° 1 après QUA-14 | `boites\claude-1\entree\2026-12-05-0307-r14-revision.md` |

Reste à faire : CI de #339 puis fusion ; ADM-11, intégration rejouée, migration (base neuve et base migrée), parcours ADM-11 et Calendrier, puis PR et fusion ; #327, fin des tests du serveur puis fusion ; QUA-14 dès le rapport de Claude n° 1 ; suite du § 4.5.
