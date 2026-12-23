# Session du 2026-12-20 · ADM-01 lot c (reprise) · `feat/adm-01c-reprise`

| | |
|---|---|
| Fait par | Claude (Sonnet 5.5), intégratrice de la mission d'équipe `docs/plan/missions/adm-01c-reprise-equipe.md` |
| Chantier | ADM (bloc B) |
| Dossier de travail | `..\travaux-planner\adm-01c-reprise` |
| Dernier commit | `ff941d02` |

## Objectif de la session

R0 (fichiers communs, inventaire), puis c1a, puis c3b, repris par diff à trois voies depuis `1c17095b` (pas de fusion des vieilles branches), puis l'intégration des lots de Codex.

## Plan

[adm-01-roles-habilitations.md](../conception/administration/adm-01-roles-habilitations.md) et l'[annexe des routes](../conception/administration/adm-01-routes.md), validés le 6 déc., avenant des douze rôles accepté le 7 déc. Fiche de mission : `docs/plan/missions/adm-01c-reprise-equipe.md` (sur `doc/coordination-2026-12-14-soir`, pas encore sur `main`).

## Fait

| Commit | Contenu |
|---|---|
| `d37ff820` | **R0** : `habilitationMiddleware.js` réunit les changements de c1a, c2c et c3a (`exigerSoi`, `exigerDroitOuSoi` en une seule version, `exigerDroitParmi`, `exigerPersonnel`, `exigerPortee` honore `req.estSoi`) ; test `controle.soi.test.js` (4) |
| `6a3c738d` | **c1a**, repris de `80c97828` : routes etablissement, journalSecurite, moteurContraintes, moteurValeurs, notification, parametrePlanning, pushToken, user ; `notificationController` ; tests `routes.comptes` (20) et `routes.securite` (24). Un conflit : `etablissementRoutes.js` (le dépôt de logo par `lireDepot` de `main` est gardé, la garde passe à `etablissement.ecrire`) |
| `ff941d02` | **c3b**, repris de `5bafbbc2` : routes devoirFichier, devoir, espaceCours ; services cours, devoirs, presences/historique, quiz/devoirs ; `matrice.js` (+2) et son test ; `routes.cours` (31). Conflits : imports, `services/cours/droits.js` (fonctions de COU-05 et règles ADM-01 réunies), dépôts de fichiers (`exigerDroit` avant `limiteDepots` et la lecture du corps) |

Deux attentes de tests corrigées, sans droit nouveau : R91 hors portée (le responsable pédagogique n'est pas admis par l'annexe, donc 403 et non 404, droit `devoirs.ecrire`) ; dépôt de fichier par un étudiant dans `espaceCoursContrat.test.js` (403 faute du droit `espace_cours.ecrire`, R131 ; l'enseignant d'une autre classe reste en 404).

## Rapport R0 au coordinateur

**Point de départ pour Codex : `d37ff820`** (R0 seul, avant c1a et c3b ; les lots de Codex ne touchent aucun fichier de ces deux lots). Branche créée depuis `origin/main` à `de18c364`.

**Inventaire** (voir `adm-01c-inventaire-r0.md`, Codex, lu sur `890e198d`) : 152 routes absentes de l'annexe, aucune disparue. Contre-lecture à `de18c364` : **22 routes de plus** arrivées depuis (comptage `router.<méthode>(` : 588 puis 610, diff des routeurs) : VSC-15b livrables de projets de filière 11 (`livrablesProjetsFiliereRoutes.js`), STA remises, `mon-stage` et messages 7 (`remisesStageRoutes.js`), Studio quiz sections 4 (`studioQuizRoutes.js`). **Total : 174 routes absentes.** Non refait : l'extraction par syntaxe de Codex (418/418 de l'annexe) ; je n'ai vérifié que la différence.

**Lots jamais commencés** (§ 9 du plan, d'après Codex) : c1, les 11 routes `statistiques` (identité, moteur et paramètres sont dans c1a) ; **c2b**, préparation et planification (rôle 9), 85 routes ; **c3c**, présences, annonces, avis, surveillants, intervenant, 162 routes ; plus les avis V7 par sujet (`notifierAdministrateurs` choisit encore tous les `admin`).

**Aucune route de c1a ni de c3b n'est hors de l'annexe.** Constat pour c3b : sur `main`, `GET /supports-cours/:id/lecteurs` (COU-05) n'a que `authenticateToken`, le service refuse hors enseignant affecté. Je ne lui ai pas donné de droit : c'est un droit de plus, donc à l'avenant.

## Vérifié

- Unitaires du serveur : **1350 verts** (108 suites), sur R0 ; `tests/habilitations` : 60 verts après c3b.
- Intégration, R0 : dossier `habilitations` + `accessControl`, `etudiants-acces`, `appelHorsLigneDroitsEtQr` : 10 suites, **70 verts**.
- Intégration, c1a : `routes.comptes` 20, `routes.securite` 24, `identiteEcole` 12, `journalSecurite` 6, `notifications` 6, `push` 12, `users` 16, `valeursMoteur` 22, `repriseParametres` 7, `desactivation` 12, `premierAdmin` 20, `contraintesDeclarees` 13 : tous verts.
- Intégration, c3b : `routes.cours` 31, `devoirs` 11, `devoirsFichier` 10, `devoirsFichierConservation` 4, `espaceCours` 15, `espaceCoursContrat` 10, `espaceCoursHistorique` 1, `espaceCoursNatif` 17, `lecturesSupports` 16, `ouvertureCours` 9, `poidsSupports` 3, `presences` 17, `mesQuiz` 6, `quizDirect` 15 : tous verts.
- ESLint sur les fichiers touchés : 0 erreur ; 1 avertissement (`services/quiz/devoirs.js`, 323 lignes, déjà signalé par la branche d'origine).
- **Pas fait** : la suite d'intégration complète du serveur (137 fichiers, une base à recréer par fichier : plusieurs heures sur ce poste) ; elle reste à la CI. Ni `routes.declarees` ni le contrôle de `verifier-neutre`.
- Poste : un seul processus Jest sur plusieurs dizaines de fichiers s'arrête sur « heap out of memory » ; les fichiers se lancent un par un (script hors dépôt). Base de test : MySQL 8.4.13 en mémoire (tmpfs), conteneur `planner_adm01c_reprise_mysql`, port 3381 (le 3371 est celui d'un autre agent).

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | **Avenant de l'annexe** pour les 174 routes absentes : c'est un changement de droits, il va au visa du chef avant tout code d'un lot qui les touche | Reprendre les lignes proposées par Codex (§ 1.1) en les ajoutant aux 22 routes ci-dessus, puis les faire viser ; rien n'est codé pour elles | à faire, chef |
| 2 | Les quatre questions de Codex (VSC-15 : PLN ou PED ; signature et révocation DOC-01/02, STA, catalogue DOC-03 ; portée du modérateur de la Bibliothèque ; justificatifs VSC-03a) | Ses propositions | chef |
| 3 | `GET /supports-cours/:id/lecteurs` : quel droit ? | À ranger dans l'avenant, avec la ligne de l'intervenant | chef |
| 4 | Alexis est-il prévenu que la pile passe à d'autres ? (fiche, question 1) | Le chef le lui dit | chef |

## État laissé

- ADM-01 lot c : **c1a et c3b repris** sur `feat/adm-01c-reprise` (3 commits en local, non poussés) ; c2a, c2c, c3a, c3d attendent Codex (aucune branche `feat/adm-01c-reprise-<lot>` ni consigne en boîte au moment de la session) ; c1 (statistiques), c2b, c3c non commencés, en attente de l'avenant.
- `suivi.md` non modifié.

## Reste à faire, dans l'ordre

1. Coordinateur : déposer la consigne de Codex avec le sha `d37ff820`, un lot à la fois (c2a, c2c, c3a, c3d).
2. Chef : viser l'avenant (question 1) ; l'intégratrice l'écrit dans l'annexe sur demande.
3. Intégratrice : à chaque rapport de Codex, contrôle des fichiers (`git diff --name-only d37ff820..<branche>`), fusion dans l'ordre c2a, c2c, c3a, c3d, suite du serveur après chacune.
4. Fin : test `routes.declarees` bloquant, fiche du module ADM, relecture du coordinateur, PR unique.

## Commandes pour le chef de projet

Rien à pousser avant la fin du lot c. Le conteneur de test se retire avec `docker rm -f planner_adm01c_reprise_mysql` (déjà fait en fin de session).

## Prompt de reprise

```text
Tu reprends l'intégration d'ADM-01 lot c (reprise de la pile des routes du serveur), chantier B,
sur la branche feat/adm-01c-reprise, dans ..\travaux-planner\adm-01c-reprise (jonction backend\node_modules).
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/equipe.md, la fiche
docs/plan/missions/adm-01c-reprise-equipe.md (branche doc/coordination-2026-12-14-soir tant qu'elle
n'est pas sur main), le plan et l'annexe d'ADM-01, puis cette fiche (docs/sessions/2026-12-20-feat-adm-01c-reprise.md).
Fait : R0 (d37ff820), c1a (6a3c738d), c3b (ff941d02), en local.
Reste : intégrer c2a, c2c, c3a, c3d de Codex dans cet ordre (contrôle des fichiers puis suite du serveur) ;
l'avenant des 174 routes absentes attend le visa du chef.
Poste : MySQL de test à relancer (docker run --tmpfs /var/lib/mysql, port 3381, voir la fiche), un fichier Jest par processus.
Règles : tes seuls fichiers de la fiche ; rien de neuf en droits hors de l'annexe visée ; fiche de session
en fin de session, suivi.md non modifié ; tout commité ; jamais de git push ; pas de co-auteur.
```
