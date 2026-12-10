# Session du 2026-12-10 (soir) · coordination · `doc/coordination-2026-12-10-soir`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session de coordination désignée par le chef |
| Chantier | tous : bloc D (mobile) puis bloc B (ADM-01), mandat élargi du chef |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-10-soir` |
| Dernier commit | voir `git log -1` (cette fiche) |

## Objectif de la session

Le chef confie au coordinateur l'avancement de tout le projet : le mobile, Planner, le reste. Il demande de décider, d'orchestrer Codex, Cursor, son ami et les sous-agents en ménageant leurs crédits, et de voir l'application sur l'émulateur. Il demande aussi de sécuriser les droits et l'authentification, de corriger les bugs, et de faire le ménage dans les skills et l'espace disque.

## Plan

Pas de code de fonction : coordination, relectures, mises à jour de branches, fusions autorisées. Les quatre choix du chef (outil de questions, 10 déc. au soir) sont dans [decisions.md](../plan/decisions.md), 10 déc. :

- **ordre** : D, puis B ; C en pause ; A plus tard ;
- **fusions** : PR prêtes à CI verte ;
- **ami du chef** : VSC-03a ;
- **ménage** : oui.

## Fait

- **Tour d'état** :
  - 33 PR ouvertes ; `main` verte à `5d6a4ad8` ;
  - environ 95 dossiers de travail, `main` local en retard de 717 commits ;
  - Cursor sur la version C (M8 et Q11 restent) ; Codex sur QUA-15, arrêté par un redémarrage de Docker ;
  - Alexis sans commit depuis le 9 déc. à 8 h 49 ;
  - aucune autre session Claude ouverte.
- **#456 fusionnée** (`eb89b5ed`).
- **#435** (ADM-01, douze rôles, 0112) : `main` fusionnée dans la branche (`323f6398`) et poussée, sans réécriture. Le seul échec venait de l'ancien test de la marge.
- **Relecture de sécurité** de #435 et #437 (sous-agent, deux défauts revérifiés dans le code par le coordinateur) :
  - #435 tient ;
  - **#437 bloquante**, trois défauts importants et deux mineurs, déposés sur la PR (commentaire du 10 déc.).
- **Skills** :
  - sept skills marketing retirés (`aa8ddd22`), ils restent dans `planner-marketing` ;
  - skill **`securite-droits`** écrit et cité par `relecture-branche` (`3199777a`).
- **VSC-03a** : branche avancée sur `main` et poussée ; fiche avec un prompt pour le poste de l'ami du chef (`88031157`).
- **QUA-15** : branche de Codex poussée, **#473** ouverte ; passage complet au 5 janv. 2027 relancé sur MySQL 8.4.13 (résultat plus bas).
- **MOB-09 (#384)** : `main` fusionnée (`3139eab0`) et poussée. Seul conflit : `package.json`. `expo-asset` passe à `~58.0.21`, version déjà dans l'arbre de `main`. Commentaire sur la PR pour Whissy.
- **Émulateur** (`hestim_pixel`) : version C (`feat/mob-ab-c`), serveur de démo local (base `planner_mobabc`, MinIO), Metro, compte fictif. Écrans vus :
  - adresse de l'école, confirmation de l'école, connexion ;
  - Aujourd'hui, Planning (semaine), Études, Ressources.
- **Ménage** : 42 dossiers de travail propres et poussés retirés. Gardés : les dossiers des missions en cours, les dossiers sales ou non poussés, et ceux qui gardent des données de banc ou de mesure (`maj44`, quatre `mot-14-*`, `pla-06`).
- `suivi.md` et `decisions.md` à jour (`e6bff0a4`).

## Vérifié

- `main` : CI verte à `5d6a4ad8`, et #456 verte avant sa fusion.
- **#435 après la fusion de `main`** : aucun doublon de migration ; « Test Backend » vert sur GitHub.
- **MOB-09 après la fusion de `main`** : tests du mobile 182/182, `expo lint` sans erreur (3 avertissements anciens), aucune adresse de CDN tiers dans `mobile/src`.
- **Sécurité du mobile** : `http://` n'est accepté qu'en développement (`mobile/src/installation.js:27`). Côté serveur, la pile d'erreur n'est renvoyée qu'en développement (`middleware/errorHandler.js:56`).
- **Défaut vu sur l'émulateur** : « À venir » montre deux fois l'examen du 14 déc. (13 h 30, G-Salle Polyvalente), sous deux noms. Il est à corriger dans C.

## Écarts et incidents

- **Ménage** : retirer `doc-03-demandes` a cassé les `node_modules` de QUA-15, qui y pointaient par une jonction. Réparé (`cmd /c rmdir` du lien, puis `npm ci`). Trois autres jonctions mortes existaient déjà avant : `bib-06-api-documents`, et `edt-03-explication` (backend et frontend).
- **Docker** : environ 33 Go récupérables. Le nettoyage a été refusé par le contrôle des permissions ; il est au chef. Les volumes nommés d'autres projets ne sont jamais touchés.
- Un reste verrouillé de `mot-14-cpsat-declarees` (`.pytest_cache`) n'a pas pu être effacé.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Date limite de reprise pour Alexis (question 17 de MOB-13), qui tient MOB-02, MOB-08 natif et les correctifs de #437 | 12 déc. à midi ; ensuite, Codex reprend ses branches sans les réécrire : correctifs de #437, puis rebase du lot 2 | au chef |
| 2 | IAG-02 chez Codex, alors que C est en pause | ne pas la lancer ; Codex garde ses crédits pour B et D | au chef |
| 3 | Nettoyage de Docker (cache, images sans nom, volumes anonymes orphelins) | le chef lance les commandes de la fin de cette fiche | au chef |

## État laissé

- **#435** : CI au moment de la fiche, voir le tableau de la PR. Elle fusionne dès qu'elle est verte (accord du chef du 9 déc.).
- **#437** : à corriger (Alexis).
- **#384** : à jour, CI en cours ; essai en mode avion, puis fusion.
- **#473** (QUA-15) : CI en cours ; passage au 5 janv. local en cours.
- **VSC-03a** : chez l'ami du chef.
- **Version C** : session de la version C et Cursor (M8, Q11). Le défaut « À venir » est à lui transmettre.
- Processus lancés par le coordinateur et encore actifs : émulateur `hestim_pixel`, serveur de démo (`node server.js`, port 5000), Metro (port 8081), conteneurs `planner_mobabc_mysql`, `planner_mobabc_minio` et `coord_qua15_5janv`.

## Reste à faire, dans l'ordre

1. Fusionner #435 dès sa CI verte ; puis demander à Alexis de remettre #437 sur `main`.
2. #473 : verdict du passage au 5 janv. ; fusionner si la CI et le passage sont verts. Le seuil de mémoire reste hors du code.
3. #384 : essai en mode avion (un PDF déjà ouvert), puis fusion.
4. Relire le plan VSC-03a quand l'ami du chef le rend.
5. Session de la version C : doublon d'examen dans « À venir » ; relire M8 et Q11 de Cursor.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\coordination-2026-12-10-soir" push -u origin doc/coordination-2026-12-10-soir
docker builder prune -f
docker image prune -f
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc. au soir : tout le projet ; ordre D mobile, puis B ADM-01 ;
C en pause ; A plus tard ; tu fusionnes une PR relue prête à CI verte, migration ou droits sans visa au chef).
Skills : coordination, relecture-branche, securite-droits, fin-de-session.
Lis AGENTS.md, puis sur main : docs/plan/suivi.md (état du 10 déc. au soir), la fin de docs/plan/decisions.md (10 déc.)
et la fiche docs/sessions/2026-12-10-doc-coordination-2026-12-10-soir.md. Relève les boîtes (..\travaux-planner\boites) et gh pr list.
Où on en est : #435 fusionne dès sa CI verte ; #437 bloquante (sécurité, Alexis) ; #384 (MOB-09) à jour, essai mode avion puis fusion ;
#473 (QUA-15) en CI, passage au 5 janv. local ; VSC-03a chez l'ami du chef ; version C chez sa session et Cursor
(défaut : examen du 14 déc. en double dans « À venir »).
Questions au chef : date limite d'Alexis (proposition 12 déc. midi, puis Codex), IAG-02 gardée, nettoyage de Docker.
Règles : pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ;
vérifier les jonctions node_modules avant de retirer un dossier de travail.
```
