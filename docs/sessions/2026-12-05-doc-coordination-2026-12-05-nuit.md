# Session du 2026-12-05 (nuit, 2 h à 2 h 30) · coordination de nuit · `doc/coordination-2026-12-05`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur de nuit (second abonnement, session de Cursor) |
| Chantier | coordination (tous) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-05` |
| Suite de | `PROMPT-REPRISE-2026-12-05-nuit.md` (`b3adb005`, puis `5c8a2096`) |

## Message au chef (réveil)

1. **Fusionnées cette nuit** : #337, #338, #326, #325, #319, #339 (noyau dans `solver/`), #327, #340 (QUA-14), #341 (ADM-11, migration 0098), #343 (QUA-13 lot a : recette automatique de l'administration, base neuve → mois publié), #342 (correctif de l'import des enseignants, trouvé par la recette). CI de `main` verte.
2. **Q1 · R14 (#331)** : viser Q52 (O1 + O2 sur la règle R, sans O3) et Q53 (plafonds) ? Proposition : oui (5/5 graines à 40 paquets, 115 et 307 paires, contre 0/5) ; objection : à 307 paires, 0,95 expulsion par coup demeure (Q58).
3. **Q2 · Sceau** : un `grep` de comptage de Claude n° 1 a lu les fichiers des graines 301 à 303. Le sceau tient-il ? Proposition : oui (un nombre d'épinglées, ni solution ni score) ; objection : le principe est rompu, tirer d'autres graines.
4. **Q3 · Import** : une adresse qui appartient à un compte d'un autre rôle (administrateur compris) le fait passer enseignant. Proposition : refuser la ligne ; objection : une école peut vouloir un rôle cumulé.
5. **Q4 · Enseignant à l'unité** (manque trouvé par la recette, aucune fonction) : créer une fonction ADM (fiche et compte dans un formulaire) ? Objection : ADM-03 et ADM-04 pourraient suffire.
6. **Q5 à Q8** : l'ajout de 2 h 05 (serveur, chantiers), reçu par relais, n'a pas servi : confirmez-vous ? `gh pr update-branch` est refusé à ma session : ajouter une règle de permission ? Fermer #322 (contenue dans `main`) ? `personnes.spec.cjs` instable sur `main` : une fonction QUA ?
7. **Agents** : tous libres. Claude n° 1 a fini la passe de documentation du noyau ; je l'ai relue et poussée (`etude/mot-14-banc-solveur`, `25c8ed42`). Cursor et Codex sont libres ; le sous-agent de QUA-13 a fini.
8. **Décisions prises en votre absence, à confirmer** : #327 fusionnée après vérification locale (sans `update-branch`) ; ADM-11 confiée à Cursor ; R14 contestée avant le plan ; QUA-13 lot a confié à un sous-agent ; correctif de l'import validé par moi (S). Détail : `decisions.md`, 5 déc.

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

## Suite (3 h 10 à 4 h 15)

| Objet | Où |
|---|---|
| **#339 fusionnée** (3 h 24) : CI verte, sans conflit, rien dans `solver/` entré dans `main` depuis sa base | GitHub |
| **#327 fusionnée** (3 h 57) après vérification locale de l'arbre fusionné (voir `decisions.md`, 3 h 57) : parcours `applications` et `tableauDeBord` 16/16 (un premier passage à froid dépasse 30 s au premier `goto`, vert rejoué) | GitHub |
| **QUA-14** : rapport de Claude n° 1 (preuve rouge, 409 compris, et verte en fuseaux `+20:00` et `+20:30`) ; `main` fusionnée dans la branche (`69898c1e`, conflit du fichier du module résolu en gardant QUA-13 et QUA-14) ; **PR #340** | `fix/qua-14-parcours-minuit` |
| **ADM-11, recette** : intégration `feriesPays` 12/12 (les premiers essais tombaient sur `resetDatabase` à plus de 30 s pendant que d'autres tests chargeaient la même base) ; mutant sans verrou tué 3 fois sur 3 ; 0098 sur base neuve et sur base migrée (après 0100 ; ligne conservée, pays vide) ; descente refusée tant qu'un pays est choisi, remontée réussie ; `main` fusionnée dans la branche (`fe6a940f`) ; lint, 239 et 706 unitaires. **Parcours : 3 échecs** : « Aucun pays » invisible (vrai défaut, `displayEmpty` manquant) ; libellé d'année « 2026-2027 (en cours) » deviné et absent des données. Corrections envoyées à Cursor (4 h 10), avec le message du serveur perdu dans `useEvenements.js` | `feat/adm-11-feries-pays` |
| Claude n° 1 sur R14 (révision après contestation) | `etude/mot-14-recherche` |

Observation : la descente des migrations suit l'ordre des noms (Umzug), pas l'ordre d'application : sur une base où 0100 est passée avant 0098, une descente défait d'abord 0100.

## Suite (4 h 15 à 4 h 55)

| Objet | Où |
|---|---|
| **#340 fusionnée** (4 h 28, `a3562d3c`) : CI verte, tête vérifiée | GitHub |
| CI de `main` après #327 : tests verts ; « Publier solver » en échec (Maven Central, 429), non relancé | run `47476059853` |
| **ADM-11** : corrections de Cursor relues (`d14cb04d` : `displayEmpty`, libellé « 2026-2027 », message du serveur gardé) ; parcours ADM-11 et Calendrier **3/3** ; périmètre conforme ; branche poussée ; **PR #341** ; parcours rejoués sur l'arbre réuni avec #340 : 2/2 (premier passage à froid au-delà de 90 s) | `feat/adm-11-feries-pays` |
| **QUA-13 lot a** confié à un sous-agent (voir `decisions.md`, 4 h 50) : branche remise sur `main`, base jetable `planner_mysql_qua13` (port 3351) | `test/qua-13-recette-automatique` |
| Point envoyé à Claude n° 1 (R14 pas encore prise ; bascule du banc proposée après R14) | `boites\claude-1\entree\2026-12-05-0450-point.md` |
| ADM-01 et ADM-03 bloquées par VSC-01 (#215, conception à geler) ; EXP demande le serveur ; rien d'autre à prendre tout de suite dans les chantiers ouverts | `suivi.md` |

Reste à faire : CI de #341 puis fusion ; rapport du sous-agent de QUA-13 lot a, relecture, PR ; R14 (réponse de Claude n° 1) ; manques trouvés par la recette, à ranger en fonctions ; message au chef au réveil.

## Suite (4 h 55 à 5 h 40)

| Objet | Où |
|---|---|
| **R14 révisée** relue (documentation seule, plan au modèle) et poussée ; **#331 laissée ouverte** : plan au visa du chef (Q52, Q53) ; fichiers scellés 301 à 303 lus par un `grep` de comptage : remonte au chef (`decisions.md`, 5 h 10) | `etude/mot-14-recherche` (`8f66fc48`) |
| **#341 ADM-11 fusionnée** (5 h 01, `d443c6fb`) : CI verte, tête vérifiée ; **CI de `main` entièrement verte**, « Publier solver » compris (le 429 de Maven Central était passager) | GitHub, run `47481635401` |
| **Bascule du banc sur `solver/`** (Claude n° 1, correctif de Codex) : relue (correctif identique, 44 fichiers sous `bench/kernel/`), empreintes 4 × 63 identiques, audits octet pour octet, banc 852/852 ; poussée | `etude/mot-14-banc-solveur` (`98e38a53`) |
| Claude n° 1 : passe de documentation (le noyau vit dans `solver/`), sur sa branche | `boites\claude-1\entree\2026-12-05-0525-doc-noyau.md` |
| QUA-13 lot a : sous-agent en cours | `test/qua-13-recette-automatique` |

Reste à faire : rapport du sous-agent de QUA-13, relecture, PR ; documentation de Claude n° 1, relecture, poussée ; manques de la recette à ranger en fonctions ; message au chef au réveil.

## Suite (5 h 40 à 6 h 15)

| Objet | Où |
|---|---|
| **QUA-13 lot a** : rapport du sous-agent relu ; recette rejouée par moi deux fois (vert, code 0) ; capture de la double authentification vérifiée (pas de clé) ; ADM-A11 rendue réelle après ADM-11 (27 réussies, 4 attendues ; vert en semaine de novembre) ; **PR #343** | `test/qua-13-recette-automatique` (`36ba03ba`) |
| **Correctif de l'import des enseignants** (trouvé par la recette) : plan court validé par moi (`e41ccdad`), codé par l'agent de Cursor (`e02219b7`, `55dac737`) ; relu (transaction par ligne, jeton dans la transaction, invitation après) ; intégration **18/18**, et **3 en échec** sur le contrôleur de `main` ; **PR #342** | `fix/adm-import-enseignants` |
| Question au chef : un import qui reprend l'adresse d'un compte d'un autre rôle le fait passer enseignant (`decisions.md`, 5 h 55) | — |

Reste à faire : CI de #342 et #343, puis fusion ; documentation de Claude n° 1 ; message au chef au réveil.

## Suite (6 h 15 à 6 h 50)

| Objet | Où |
|---|---|
| **#343 fusionnée** (6 h 43, `f159ab70`) et **#342 fusionnée** (6 h 47, `685f02cf`) : CI verte avant chaque fusion, aucun fichier commun (la recette importe des lignes complètes) | GitHub |
| Message au chef écrit en tête de cette fiche | — |

Reste à faire : CI de `main` à `685f02cf` ; documentation de Claude n° 1 (relire, pousser) ; la PR de cette coordination, à ouvrir pour le chef.

**Prompt de reprise (à jour)** : lis `PROMPT-REPRISE-2026-12-05-nuit.md` puis cette fiche ; tour d'état (`boites\envoyer.ps1 -Etat`, `sortie\` de codex, cursor et claude-1, `gh pr list`) ; puis le dernier « Reste à faire ». Bases locales : `planner_mysql_nuit` (3341) et `planner_mysql_qua13` (3351), jetables ; Claude n° 1 garde `planner_mysql_marge` (3331).

## Suite (6 h 50 à 11 h)

| Objet | Où |
|---|---|
| CI de `main` à `685f02cf` **entièrement verte**, publications comprises (exécution `47490748546`) | GitHub |
| **Documentation du noyau** (Claude n° 1) relue et poussée : `c940c719` (`MODELE_MATHEMATIQUE.md`, `MATRICE_ECARTS.md`, `PARAMETER_CATALOG.md`, 38 lignes ajoutées et 38 retirées) et `25c8ed42` (fiche 19). Les 40 citations K sont remises sur `solver/…/noyau/`, et sept ont été vérifiées par moi dans le code. Deux constats corrigés : CX-22 (pas de « rendre la main ») et CX-17 (seuil `OSCILLE`) | `etude/mot-14-banc-solveur` (`98e38a53..25c8ed42`) |
| Réponse à Claude n° 1 : ligne datée de `PARAMETER_CATALOG.md` laissée telle quelle ; aucune nouvelle tâche | `boites\claude-1\entree\2026-12-05-1100-doc-noyau-relue.md` |
| PR de cette coordination : #344, fusionnée en dernier | GitHub |

Reste à faire : rien pour la nuit. Le chef reprend avec le « Message au chef » en tête de cette fiche. Les agents sont libres. La base `planner_mysql_qua13` (3351) tourne encore : elle est jetable et peut être arrêtée.

Reste à faire (4 h 15, pour mémoire) : CI de #340 puis fusion ; ADM-11, corrections de Cursor puis parcours rejoués, PR, fusion ; R14 (relecture du rapport de Claude n° 1, plan au chef) ; bascule du banc sur `solver/` après E2 (à confier : `etude/mot-14-banc-solveur` est la branche où écrit Claude n° 1) ; QUA-13 lot a (à proposer à Claude n° 1 après R14).
