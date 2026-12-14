# Session du 2026-12-14 (suite) · MOB-12 / MOB-13 (bloc D), lots 13m, 13n, 13o · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | session Claude |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | voir `git log -1` (fiche) ; code : `d227bc71` |

## Objectif de la session

Reprendre après l'avenant 6 (clos côté code, [fiche](2026-12-14-feat-mob-ab-c.md)). Le créneau d'émulateur de l'avenant 6 a été reporté par le coordinateur après les tests de Codex. Trois lots demandés par le chef (via le coordinateur), un plan court chacun, visé avant tout code :
- 13m, Applications › Projets ;
- 13n, Planning à deux vues ;
- 13o, Alertes en un seul fil.

## Fait

| Commit | Contenu |
|---|---|
| `ec5b5f6e` | fusion d'`origin/main` (VSC-15, #520) dans la branche, sans conflit |
| `75517d7d` | plan de 13m, visé |
| `c202befd` | 13m, étape 1 : `projets/lire.js`, `api.js`, `fichiers.js` ; source `projet` de l'aperçu |
| `5a8a726c` | 13m, étape 2 : `PiecesJointes` reçoit `copie` et `route` |
| `1e30af5b` | 13m, étape 3 : tuile Projets en Études, liste, fiche, textes |
| `ffbab0ff` | module MOB : 13m |
| `ec2849f4` | plan de 13n, visé |
| `22292023` | 13n : Semaine et Mois ; Semaine en liste dès 1,3 ou avec TalkBack (`semaine/repli.js`) |
| `07fd5f2f`, `b17d5be6` | plan de 13o, visé, avec ses réponses |
| `2af1d38c` | 13o, étape 1 : `alertes/fil.js`, `apparence.js`, `dates.js`, `fondNonLue`, `marquerAlerteLue` |
| `d227bc71` | 13o, étape 2 : `LigneFil.jsx`, `icones.js`, écran Alertes en un seul fil |
| `3f7b5de7` | module MOB : 13n et 13o |

Détails à retenir :
- **13m** : la tuile se cache sur un `404` sans code ; la liste et les fiches sont gardées dans `planner.cache.projets` et `planner.cache.projet-<id>` ; les pièces passent par le moteur de reprise et le dossier isolé de 13i. Le mobile n'a pas d'arabe (fr et en seulement) : l'arabe viendra avec le lot 11.
- **13n** : seuil de repli à 1,3 (la grille plafonne ses textes à 1,2), proposé par la session et retenu par le coordinateur, plus fidèle que les 200 % de la consigne.
- **13o** : le serveur n'a **pas de type métier** de notification (`info`, `warning`, `error`, `success` seulement). Le logo du module vient du lien, le titre ne sert qu'en repli et pour la pastille (table testée dans `alertes-apparence.test.js`).

## Vérifié

- Suite mobile complète (`jest -w 2`), verte avant chaque commit de code :

  | Étape | Suites | Tests |
  |---|---|---|
  | après la fusion | 127 | 962 |
  | 13m, étapes 1 et 2 | 130 | 978 |
  | 13n | 132 | 998 |
  | 13o, étape 1 | 134 | 1050 |
  | 13o, étape 2 | 135 | 1060 |

- ESLint `src aides-test` : 0 erreur, 3 avertissements connus de `i18n.js`.
- `node scripts/verifier-neutre.mjs` : propre.
- Deux régressions attrapées par la suite complète et corrigées : un point médian dans « Projet annuel » (`textes-humains.test.js`), et `erreur.message ??` dans un écran (`refus.test.js`).
- **Non vérifié** : rien n'a été fait à l'émulateur, ni pour l'avenant 6, ni pour 13m, 13n et 13o. Aucune capture.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 6 | lot 13m | § 5 du plan | tranchées par le coordinateur |
| 1 à 5 | lot 13n | § 5 du plan | tranchées par le coordinateur |
| 1 à 7 | lot 13o | § 5 du plan | tranchées par le coordinateur |
| 11 | créneau d'émulateur | le coordinateur donnera le feu vert après les tests de Codex | en attente |
| — | champ « type » des notifications côté serveur | à proposer au chef (lot serveur) | à remonter |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) : MOB-13, avenant 6 et lots 13m, 13n, 13o → **code fait** ; constats à l'émulateur et captures à faire.
- Branche non poussée : tous les commits de la session, depuis `ec5b5f6e`.

## Reste à faire, dans l'ordre

1. Au créneau d'émulateur, avec l'accord du chef et après avoir prévenu le coordinateur : relancer le serveur de démo (`mob-ab-c\backend`, port 5000), puis lancer `hestim_pixel` (vérifier d'abord la mémoire libre).
2. Avenant 6 : l'affiche d'une annonce fictive (SQL dans `planner_mobabc`), 13i (Wi-Fi, données mobiles, coupure et reprise, purge à la déconnexion).
3. 13m : un projet fictif publié avec un jalon et une pièce PDF, posé par SQL pour un groupe du compte de démo : liste, fiche, pièce en Wi-Fi puis sur données mobiles, coupure et reprise.
4. 13n : Semaine en grille, puis en liste au plus grand texte ; TalkBack allumé puis éteint, écran ouvert.
5. 13o : le fil en clair et en sombre, puis à 200 % ; une alerte touchée passe à lue et la cloche baisse ; hors réseau, la ligne redevient non lue.
6. Captures de 13h à 13o (clair, sombre, 200 %) dans `..\travaux-planner\captures\mob-13-avenant-6\`, hors du dépôt.
7. Relecture du coordinateur, puis push et PR par le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

La PR de `feat/mob-ab-c` est à ouvrir ou à mettre à jour après le créneau d'émulateur et la relecture du coordinateur.

## Prompt de reprise

```text
Tu reprends MOB-12 / MOB-13 (bloc D), lots 13m, 13n, 13o et avenant 6, du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
les plans docs/conception/application/mob-ab-c-avenant-6.md, mob-ab-c-lot-13m-projets.md,
mob-ab-c-lot-13n-planning-deux-vues.md, mob-ab-c-lot-13o-notifications.md,
et la fiche docs/sessions/2026-12-14-feat-mob-ab-c-2.md.
Fait : avenant 6 (13h à 13l) et lots 13m, 13n, 13o codés et commités (jusqu'à d227bc71), suite mobile verte (135 suites, 1060 tests).
Reste : le créneau d'émulateur, avec l'accord du chef et après avoir prévenu le coordinateur (feu vert attendu après les tests de Codex).
Il sert à :
- relancer le serveur de démo depuis mob-ab-c\backend, puis lancer hestim_pixel (mémoire libre d'abord) ;
- vérifier l'affiche d'annonce, 13i, le projet fictif de 13m, le repli de 13n, le fil de 13o ;
- faire les captures de 13h à 13o dans ..\travaux-planner\captures\mob-13-avenant-6\.
Questions en attente : la date du créneau (chef) ; le champ « type » des notifications côté serveur, à proposer au chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; git add <fichiers> ;
jamais .agents/, backend/.expo/ ni skills-lock.json ; jest -w 2, et prévenir le coordinateur avant une suite complète ;
une seule suite lourde à la fois ; aucune mention de Claude ou d'IA dans les commits ;
le mot de passe du compte de démo reste dans prive\ ; fiche de session à jour en fin de session ;
suivi.md et decisions.md non modifiés ; jamais de git push.
```
