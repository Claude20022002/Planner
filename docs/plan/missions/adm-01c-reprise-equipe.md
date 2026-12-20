# Mission d'équipe · ADM-01 lot c · reprise de la pile des routes du serveur

| | |
|---|---|
| État | ouverte, R0 pas encore lancé ; **inventaire de R0 fait par Codex le 19 déc.** ([adm-01c-inventaire-r0.md](adm-01c-inventaire-r0.md), lu sur `890e198d` : 152 routes absentes de l'annexe, aucune disparue ; c1 33, c2b 85, c3c 162 routes) : l'intégratrice le vérifie et en tire l'avenant de l'annexe, au visa du chef |
| Équipe | une **nouvelle session Claude** (intégratrice) et **Codex** (membre) |
| Modèles recommandés | Claude : le plus capable disponible (Fable 5.2, sinon Opus 5.5). Codex : son modèle le plus fort, effort `xhigh`. Raison : droits et sécurité, sur 399 routes |
| Attribuée le | 18 déc. 2026, 23 h 57, par le coordinateur ; **décision du chef** : 18 déc., 23 h 54 (« codex et claude dans une nouvelle session »), [decisions.md](../decisions.md) |
| Module et chantier | [ADM](../modules/ADM-administration.md) · bloc **B** (« l'école se configure seule »), ouvert le 7 déc. ; mandat du 10 déc. : D (mobile) puis B |
| Fonction | ADM-01, **lot c** : chaque route du serveur passe aux droits nommés à portée des douze rôles, d'après l'annexe · L |
| Branche d'intégration | `feat/adm-01c-reprise`, depuis `origin/main` au moment de R0 |
| Dossier de l'intégratrice | `..\travaux-planner\adm-01c-reprise` |
| Plan de conception | [adm-01-roles-habilitations.md](../../conception/administration/adm-01-roles-habilitations.md) et l'[annexe des routes](../../conception/administration/adm-01-routes.md) · **validés par le chef le 6 déc.**, avenant des douze rôles accepté le 7 déc. |

## Pourquoi une reprise

La pile a été codée par Destroya2 (Alexis) les 7 et 8 déc. : #441 (c1a), #444 (c2a), #445 (c2c), #438 (c3a), #440 (c3b), #439 (c3d). Elle vise toutes `feat/adm-01b-roles-comptes`. Depuis :

- le lot b est entré dans `main` **en squash** (#437, `d2361efb`, 16 déc.) ; son dernier correctif, `5f336f1c`, y est aussi (vérifié le 18 déc.) ;
- chaque branche de lot a **290 commits de retard** sur `main`, et cinq sur six sont en conflit ;
- aucun commit n'a été fait depuis le 9 déc.

**On ne fusionne pas les vieilles branches** : leur base est celle d'avant le squash (voir la mémoire « PR empilées et squash »). On reprend **le seul diff de chaque lot**, appliqué à trois voies sur le point de départ :

```powershell
git diff <base du lot> origin/feat/adm-01<lot> -- <fichiers du lot> > lot.patch
git apply -3 lot.patch
```

Bases : `1c17095b` pour c1a, c2a, c2c, c3a, c3b ; `9243da5f` pour c3d. Chaque commit de reprise nomme son origine : « repris de `<sha>` (Destroya2) ».

## Critère de « terminé »

Recopié du plan, § 1 et § 9 :

- chaque route de l'annexe admet exactement les rôles de sa ligne, avec sa portée ;
- un test par route touchée (§ 8.2) ; un responsable de niveau ne voit ni ne modifie rien hors de son niveau (ADM-66) ;
- le test `routes.declarees` devient **bloquant** à la fin de c3 ;
- un lot livré seul ne retire de droit à personne ; tous les tests existants restent verts.

## L'équipe

| Agent | Rôle | Lots | Branche | Dossier |
|---|---|---|---|---|
| nouvelle session Claude | **intégratrice** | R0 (fichiers communs, inventaire), puis **c1a**, **c3b**, l'intégration | `feat/adm-01c-reprise` | `adm-01c-reprise` |
| Codex | membre | **c2a**, puis **c2c**, **c3a**, **c3d**, un à la fois | `feat/adm-01c-reprise-<lot>` | `adm-01c-<lot>` |

**Consigne du chef (20 déc., 23 h 27)** : le coordinateur dépose la consigne de Codex avec le point de départ **`d37ff820`** (R0), **un lot à la fois** : c2a, puis c2c, c3a et c3d. Chaque lot part de `d37ff820`, sur sa branche `feat/adm-01c-reprise-<lot>` et dans son dossier `adm-01c-<lot>`. Le lot suivant ne part qu'après la relecture du précédent. **c2a est déposé et lancé le 20 déc. à 22 h 54.**

Codex commence **après** la reprise de VSC-15b qu'il fait aujourd'hui. Son bac à sable ne commite plus (`index.lock`) : il laisse le lot rangé et testé, non commité, et le coordinateur le commite après relecture.

## Les propriétaires

| Fichier ou dossier | Propriétaire |
|---|---|
| `backend/middleware/habilitationMiddleware.js` (écrit par c1a, c2c et c3a : 37, 23 et 51 lignes) | intégratrice, **à R0**, pour les trois lots d'un coup |
| `backend/services/habilitations/` (dont `matrice.js`, écrit par c3b), `backend/tests/habilitations/` | intégratrice |
| `backend/tests/integration/habilitations/routes.declarees*` et l'aide commune de ces tests | intégratrice |
| la conception, l'annexe, `docs/plan/modules/ADM-administration.md` | intégratrice |
| lot **c1a** : `controllers/notificationController.js` ; `routes/` etablissement, journalSecurite, moteurContraintes, moteurValeurs, notification, parametrePlanning, pushToken, user ; ses deux tests `routes.comptes`, `routes.securite` | intégratrice |
| lot **c3b** : `routes/` devoirFichier, devoir, espaceCours ; `services/cours/{droits,sections,supports}.js`, `services/devoirs/rendusFichier.js`, `services/presences/historique.js`, `services/quiz/devoirs.js` ; tests `devoirs`, `devoirsFichier`, `espaceCours`, `routes.cours` | intégratrice |
| lot **c2a** : `controllers/enseignementController.js`, `middleware/porteeReferentiel.js` ; `routes/` appartenir, campus, composante, cours, creneau, enseignement, filiere, groupe ; tests `routes.appartenances`, `routes.referentiel` | Codex |
| lot **c2c** : `controllers/{enseignant,etudiant}Controller.js`, `routes/{enseignant,etudiant}Routes.js`, `services/{enseignants,etudiants}/portee.js` ; tests `routes.enseignants`, `routes.etudiants` | Codex |
| lot **c3a** : `controllers/` demandeReport, imprevu, reportConfirmation, reservation ; `routes/` conflit, demandeReport, evenement, examen, imprevu, reservation, salle ; `services/planning/{examens,imprevus,reports,reservations}.js` ; test `routes.seances-salles` | Codex |
| lot **c3d** : `routes/` jeux, passation, sessionJeu ; `services/jeux/*`, `services/studio/tentatives.js` ; tests `routes.jeux`, `routes.passation`, `routes.sessionJeu`, `tests/utils/simulationService.test.js` | Codex |
| les routes ajoutées à `main` depuis le 7 déc. (inventaire de R0) | attribuées au coordinateur après R0, **lot par lot**, une fois l'annexe complétée et visée |
| `docs/plan/suivi.md`, `docs/plan/decisions.md`, cette fiche | coordinateur |

Si un lot doit écrire un fichier d'un autre, il s'arrête et le demande par le coordinateur.

## Les rendez-vous

| Rendez-vous | Qui | Ce qui se passe |
|---|---|---|
| **R0** | intégratrice | (1) branche depuis `origin/main` ; (2) les changements de `habilitationMiddleware.js` des trois lots, repris et réunis, avec leurs tests ; (3) **inventaire** : les routes de `main` absentes de l'annexe (DOC-03, VSC-08, VSC-15b, FIN-01, QJE-14a et les autres arrivées depuis le 7 déc.), et les lots du § 9 jamais commencés (c1 : identité, configuration, statistiques ; c2b : préparation et planification, rôle 9 ; c3c : présences, annonces, avis, surveillants, intervenant) ; (4) suite du serveur verte ; (5) rapport « R0 prêt, sha … » avec l'inventaire. **L'avenant de l'annexe pour les routes nouvelles est un changement de droits : il va au visa du chef avant tout code** |
| **R1 à R4** | Codex | un rapport par lot (modèle de `docs/plan/equipe.md`, § 7) : c2a, c2c, c3a, c3d |
| **R1' et R2'** | intégratrice | c1a, puis c3b |
| **Intégration** | intégratrice | ordre : c1a, c2a, c2c, c3a, c3b, c3d. Contrôle des fichiers (§ 6) avant chaque fusion ; suite du serveur complète après chacune |
| **Relecture** | coordinateur | `relecture-branche` sur `feat/adm-01c-reprise`, avec le périmètre réuni |
| **Visa** | chef | droits et sécurité : la PR unique ne fusionne qu'après son visa. Le chef ferme ensuite #438 à #445 |

*(coordinateur)* Une PR unique pour le lot c (au lieu d'une par lot, § 9 du plan) : avec la base fusionnée en squash, des PR empilées conflictent à chaque fusion. Les lots restent séparés en commits et en branches de lot.

## Ce qui est déjà décidé

- Les douze rôles, cumulables sauf l'étudiant ; huit rôles du personnel (A15) ; double authentification obligatoire pour eux (plan, § 3 et 3 bis).
- Les dépendances du § 9 avec #391, #392, #390, #394 et #380 sont levées : ces PR ne sont plus ouvertes. À vérifier à R0.
- Pas de `git push`, pas de co-auteur ; `git add <fichiers>` ; aucune donnée réelle.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Alexis est-il prévenu que la pile passe à d'autres ? | Le chef le lui dit, pour qu'il ne pousse plus sur ces branches | chef |

## Prompt de l'intégratrice (session Claude à ouvrir)

```text
Tu es l'intégratrice de la mission d'équipe ADM-01 lot c (reprise de la pile des routes du serveur), chantier B.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/equipe.md,
puis la fiche docs/plan/missions/adm-01c-reprise-equipe.md (branche doc/coordination-2026-12-14-soir tant qu'elle n'est pas sur main),
le plan docs/conception/administration/adm-01-roles-habilitations.md et son annexe adm-01-routes.md.
Crée la branche feat/adm-01c-reprise depuis origin/main, dans ..\travaux-planner\adm-01c-reprise (jonction backend\node_modules).
Fais R0 comme la fiche le dit, puis rends compte au coordinateur : sha, inventaire des routes absentes de l'annexe et des lots jamais commencés.
Ensuite c1a puis c3b, repris par diff à trois voies (pas de fusion des vieilles branches), puis l'intégration des lots de Codex dans l'ordre de la fiche.
Tu n'écris que tes fichiers de la fiche. Droits et sécurité : rien de neuf hors de l'annexe visée ; un avenant va au chef.
Fiche de session à chaque fin ; suivi.md non modifié ; tout est commité ; jamais de git push ; pas de co-auteur.
```

## Consigne de Codex (boîte, après R0)

Déposée par le coordinateur avec le sha de R0, un lot à la fois : dossier `adm-01c-<lot>` créé depuis ce sha (jonction `backend\node_modules`), diff du lot appliqué à trois voies, tests du lot et suite du serveur, rapport R*n* dans `sortie\`.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 18 déc., 23 h 57 | fiche écrite ; fichiers communs relevés (`habilitationMiddleware.js`) ; lot b entier sur `main` | — |
