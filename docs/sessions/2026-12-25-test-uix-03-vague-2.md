# Session du 2026-12-25 · UIX-03 · `test/uix-03-vague-2`

| | |
|---|---|
| Fait par | Équipe 7, Interface (Claude, session de Cursor) |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-03-vague-2` |
| Dernier commit avant la fiche | `4077969a` |

## Objectif de la session

La vague 2 d'UIX-03, dans l'ordre du § 13 : les pages 1 à 12, puis les compléments des audits partiels. Consigne de la coordination de Cursor, le 24 déc. au soir.

La session devait d'abord faire les quatre correctifs rtl (`fix/uix-03-secondaryaction-rtl`). Le chef les a confiés à l'agent de Cursor avant le premier commit. Le dossier `uix-03-secondaryaction-rtl` lui a été rendu propre, sans commit. Mes questions sur leurs tests (Q1 à Q3, plus bas) lui ont été transmises.

## Plan

[docs/conception/interface/uix-03-axe-parcours.md](../conception/interface/uix-03-axe-parcours.md), § 11 (`verifierAxe`), § 12 (règle de propriété) et § 13 (relevé de la vague 2, visé).

## Fait

Une page par commit, chacune avec un appel à `verifierAxe` d'`outils.cjs`. Aucune violation n'a été relevée, donc aucun correctif.

| Commit | Page (§ 13) | Parcours | Ce qui est audité |
|---|---|---|---|
| `619cac68` | 1. Disponibilités | `horlogeEcole` | `main`, après la lecture des dates, fenêtre refermée |
| `7529176b` | 2. Mes cours | `espaceCours` | `main`, côté étudiant |
| `70154fe4` | 3. Demandes de report | `report` | la liste de l'enseignante et celle de l'administration (premier test) |
| `518927c0` | 4. Réservations | `reservations` | la liste, avec la réservation créée |
| `2a819a02` | 5. Offres de stage | `offresStage` | la liste, côté administration et côté étudiant |
| `2197afe6` | 5. Fiche publique d'une offre | `offrePublique` | `body`, offre ouverte puis fermée |
| `2c67a821` | 6. Suivi de stage public | `suiviStage` | `body`, avant la saisie, après la saisie, puis lien révoqué |
| `d7dd1b58` | 7. Avis de stage | `avisStage` | la liste, avec l'avis publié |
| `bd86f3c6` | 8. Annuaire et Ma fiche | `annuaire` | Ma fiche, vide ; l'annuaire, avec la fiche |
| `87d24080` | 9. Idées de projet | `ideesProjet` | la liste, avec l'idée trouvée |
| `e62f1072` | 10. Session de jeu | `sessionsJeu` | `/jeux/direct/:id` (téléphone de l'étudiante) et `/jeux/sessions/:id` (tableau de l'enseignante) |
| `3bc69c26` | 11. Identité de l'école | `adm-11-feries-pays` | `main`, en français |
| `2b9186dd` | 12. EDT mensuel | `publication` | `main`, changements en attente |
| `8a83620a` | Complément : Conventions | `conventions` | `main`, côté étudiante et côté administration |
| `08a019fd` | Complément : Examens | `convocations` | `main` de l'administration |
| `d21750fb` | Complément : Projets de filière | `projetsFiliere` | `main` de la fiche publiée |
| `c2ef5929` | Complément : Documents | `demandes-documents` | `main`, pour l'administration, l'étudiant, le personnel et l'enseignant |
| `ef465595` | Complément : Groupes | `referentiel-groupes` | test neuf : les fenêtres « Nouvelle promotion » et « Modifier le groupe » |
| `4077969a` | Complément : Modules | `referentiel-modules` | test neuf : les fenêtres « Ajouter un module » et « Modifier le module » |

## Vérifié

- Chaque parcours a été lancé seul, sous le verrou de tests, sur la base jetable `DB_PORT=3314`, avec `--trace=off --reporter=list`, sans solveur (`PARCOURS_SOLVEUR_URL` factice : aucun de ces parcours ne génère). Les 18 fichiers passent, tous leurs tests compris. La base a été supprimée à la fin.
- `node --check` et ESLint passent sur les parcours. `node scripts/verifier-neutre.mjs` et le contrôle des secrets passent à chaque commit.
- Premier lancement arrêté au démarrage du serveur : `ERR_MODULE_NOT_FOUND` pour `@aws-sdk/client-s3`. Les `node_modules` du dossier étaient des jonctions vers le dépôt principal, à `c545a11e`, dont les `package-lock.json` diffèrent d'`origin/main`. J'ai lancé `npm ci` dans `backend` et `frontend` du dossier, avec l'accord de la coordination. Le dossier a donc maintenant ses propres `node_modules`, et plus de jonctions.
- **`horlogeEcole`, instable et sans rapport avec UIX-03** (formulation demandée par la coordination) : l'assertion « Du = lendemain » reçoit parfois le jour même (`2026-12-25` au lieu de `2026-12-26`). Quatre passages, entre 00 h 10 et 00 h 26 UTC :
  1. ma version, audit placé avant l'ouverture de la fenêtre : échec ;
  2. la version de `main`, sans changement : succès ;
  3. ma version, audit placé après les dates : échec ; rien ne précède l'assertion en échec qui diffère de `main` ;
  4. la version de `main` : succès, puis ma version (audit après les dates) : succès. C'est la version commitée.

  La piste la plus probable selon la coordination est le passage de minuit UTC. La cause n'est pas cherchée, et rien n'est corrigé : le constat est parti à la coordination, qui le transmet au propriétaire.
- Pas lancés : les tests unitaires (aucun fichier de `src` touché) et le build.
- Après relecture (règle des fichiers courts) : `demandes-documents.spec.cjs` ramené de 306 à 300 lignes, sans rien perdre de ce qui est testé (en-tête sur une ligne, fonction locale `auditer`, liste des rôles sur une ligne). Relancé seul sous le verrou, base 3314 recréée pour l'occasion : 10 tests sur 10 (2,7 min), le 25 déc. à 07 h 01. Les deux essais précédents (01 h 24 et 01 h 30) avaient dépassé les 90 s du webServer pendant les tests de #671. Le délai n'a pas été touché.

## Écarts avec le plan

- Page 10 : `/jeux/session/:code` ne fait que rediriger. L'audit porte sur les écrans où elle mène, `/jeux/direct/:id` et `/jeux/sessions/:id` (Q4, tranchée par la coordination).
- Fiches publiques (pages 5 et 6) : elles n'ont pas d'élément `main`, donc l'audit vise `body`, que la signature de `verifierAxe` permet (accepté par la coordination).
- Page 1 : l'audit vient après la lecture des dates, fenêtre refermée, et pas juste après le chargement (accepté par la coordination).
- Page 5 : deux commits, un par parcours (liste, puis fiche publique).
- Groupes et Modules : le complément est un test neuf dans chaque parcours, parce qu'aucun test existant n'ouvrait ces fenêtres. Celui de Modules a un délai de 90 s : il dépassait les 30 s par défaut pendant le second audit. Le délai du webServer n'est pas touché.
- Compléments : `convocations`, `referentiel-groupes` et `referentiel-modules` gardent leur propre fonction d'audit locale. J'y ajoute `verifierAxe` sans refaire l'existant, qui sort du plan.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 | Comment tester en rtl les lignes de `VerificationSurprise`, `BibliothequeDialog` et `OngletAppel`, qui ne se rendent pas côté serveur ? | La ligne est exportée par son nom, dans le même fichier (coordination). Transmis à l'agent de Cursor | tranchée |
| Q2 | Où mettre le test de chaque fichier ? | À côté du fichier (coordination) | tranchée |
| Q3 | Arabe forcé sans traduction pour ces tests ? | Oui (coordination) | tranchée |
| Q4 | Que doit auditer la page 10 ? | `/jeux/direct/:id` et `/jeux/sessions/:id`, en un commit (coordination) | tranchée |
| Q5 | E3 est-elle remise, pour la page 12 ? | Oui : #653 et #654 sont fusionnées (coordination) | tranchée |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-03 → vague 2 finie pour les pages 1 à 12 et les compléments. Branche `test/uix-03-vague-2` non poussée (19 commits et la fiche). Restent les routes sans parcours du § 13, et les pages 1 à 3 de la vague 1 (emploi du temps), maintenant qu'E3 est remise.
- Correctifs rtl des quatre `secondaryAction` : chez l'agent de Cursor, sur `fix/uix-03-secondaryaction-rtl`.
- Base 3314 supprimée, verrou de tests rendu à 01 h 18.

## Reste à faire, dans l'ordre

1. Relecture par la coordination, puis push et PR (après la publication des images de la mise en production : `main` est gelée).
2. Les pages 1 à 3 de la vague 1 (emploi du temps), qui attendaient E3 : l'audit, et la règle du § 12 si une violation tombe dans `pages/emploi-du-temps/` ou dans le studio.
3. Les routes sans parcours du § 13 (accueil public, projection de l'appel, présence, annonces, etc.) : un nouveau parcours par page (§ 4).
4. Q-U2 : reprendre les maquettes de #632 sur le plan UIX-14, une par commit, après la fusion de #652.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-03-vague-2" push -u origin test/uix-03-vague-2
gh pr create --base main --head test/uix-03-vague-2 --title "UIX-03 : vague 2 des audits axe-core (pages 1 à 12 et compléments)" --fill
```

## Prompt de reprise

```text
Tu es l'équipe 7, Interface (UI/UX) de Planner, et tu reprends UIX-03 (audits axe-core des parcours).
Lis d'abord AGENTS.md, docs/plan/README.md et docs/plan/suivi.md (lecture seule), puis le plan
docs/conception/interface/uix-03-axe-parcours.md (§ 4, § 11 à 13) et cette fiche
(docs/sessions/2026-12-25-test-uix-03-vague-2.md).
Fait : la vague 2 du § 13 (pages 1 à 12 et compléments des audits partiels) est sur test/uix-03-vague-2,
une page par commit, sans aucune violation relevée. La branche n'est pas poussée : vérifie avec gh pr list
si elle a une PR, et si elle est fusionnée.
Reste : (1) les pages 1 à 3 de la vague 1 (emploi du temps), maintenant qu'E3 est remise : on ajoute l'audit,
et si une violation tombe dans pages/emploi-du-temps/ ou dans le studio, on applique la règle du § 12
(test.fixme avec la règle, constat au coordinateur, pas de correctif) ; (2) les routes sans parcours du
§ 13, un nouveau parcours par page ; (3) Q-U2, les maquettes de #632 sur le plan UIX-14, après la fusion de #652.
Les correctifs rtl des secondaryAction sont à l'agent de Cursor, pas à toi.
Méthode : branche neuve depuis origin/main, dossier ..\travaux-planner\<nom>, avec ses propres node_modules
(npm ci : une jonction vers le dépôt principal peut avoir des dépendances en retard sur main). Base jetable
seulement au feu vert du coordinateur et jamais sous 3 Go libres, supprimée en fin de session. Verrou de tests
..\travaux-planner\verrou-tests.txt : prendre seulement s'il est absent (>>), un parcours à la fois, le rendre
en supprimant le fichier, et le rendre dès que quelqu'un s'inscrit. --trace=off --reporter=list. Si le
webServer dépasse 90 s, relance quand le poste est calme, sans relever le délai.
horlogeEcole est instable vers minuit UTC, sans lien avec UIX-03 : ne t'y attarde pas.
Règles : pas de code hors du plan validé ; questions numérotées avec proposition ; git add <fichier> ;
commits locaux sans co-auteur ; jamais de git push ; node scripts/verifier-neutre.mjs avant de dire « prêt » ;
fiche de session en fin de session, suivi.md non modifié ; les SHA vont à la coordination de Cursor.
```
