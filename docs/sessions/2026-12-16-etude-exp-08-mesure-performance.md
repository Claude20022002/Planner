# Session du 2026-12-16 · EXP-08 · `etude/exp-08-mesure-performance`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | EXP |
| Dossier de travail | `..\travaux-planner\exp-08-mesure-performance` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; étude en `6a7c12ba` |

## Objectif de la session

Dire où le serveur passe son temps sur les routes les plus utilisées, et si un module Rust aurait un sens quelque part. Étude seule : pas de correctif, pas de dépendance, pas de donnée réelle.

## Plan

Mission `docs/plan/missions/exp-08-mesure-performance.md`. Le livrable est l'étude, pas un plan de code à faire valider avant la mesure. Les scripts de mesure sont le moyen de l'étude.

## Fait

- `6a7c12ba` : jeu fictif, publication des emplois du temps, mesure des routes, EXPLAIN, profil CPU, sonde du solveur, et l'étude `docs/conception/exploitation/exp-08-mesure-performance.md`.

## Vérifié

Mesure sur MySQL 8.4.13, base jetable `planner_perf`, Node v24.24.0, Ryzen 5 5500U. Quinze routes, 21 échantillons après 2 chauffes, toutes en HTTP 200.

| Repère | Chiffre |
|---|---|
| Connexion, médiane / p95 | 413 ms / 461 ms, dont 34 ms de SQL |
| bcryptjs dans le profil | 9,5 s, environ 367 ms par connexion, 15 % du processus |
| Calcul hors attente | 63 % du processus de 63,6 s (dont 23 % de chargement des modules au démarrage) |
| Route suivante | Aujourd'hui, 51 ms (p95 64 ms) |
| Mes cours | 37 ms, 22 requêtes, somme SQL 61 ms (lectures en parallèle) |
| Charge des 15 routes | 36,4 s, chauffe comprise |
| Génération | HTTP 202 en 27 ms, puis `failed` : aucun enseignement, avant le solveur |
| Port 8080 | rien n'écoute |
| Journal lent | `log_output = FILE`, seuil 50 ms. Un SELECT sur `mysql.slow_log` ne le lit pas. Plus haut échantillon SQL vu par Node : 44 ms |

Les tailles, le tableau complet et les plans `EXPLAIN` sont dans l'étude.

`node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur (7 exceptions justifiées).

## Écarts

- Le journal lent est un fichier (`/var/lib/mysql/…-slow.log` sur le serveur), pas la table `mysql.slow_log`. La mission demandait de le dire dans ce cas.
- Le solveur n'a pas été chronométré : rien n'écoute le port 8080, Maven est absent, et `--resoudre` attend sans limite. Docker n'a pas été lancé. La génération échoue avant l'appel, faute d'enseignements dans le jeu.
- Les résultats publiés coupent le journal Sequelize (`logging: false`) : une requête visible, 11 ms d'horloge. Le temps SQL de cette route est sous-estimé.
- Une première mesure, avant la publication des mois, donnait une enveloppe vide (environ 130 octets) pour Aujourd'hui et la semaine étudiante. Les chiffres de l'étude sont ceux d'après les 480 envois.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Ouvre-t-on une fonction courte pour mesurer une bibliothèque bcrypt native, au coût 12, sans changer le défaut ? Proposition : oui, après accord du chef, parce qu'une dépendance native lui revient. | | Ouverte, pour le chef |

## État laissé

- EXP-08 → étude de temps rédigée sur `etude/exp-08-mesure-performance` (`6a7c12ba` et le commit de cette fiche). Aucun correctif. Le critère du module (un correctif par faille haute) n'est pas clos : il n'était pas dans cette mission.
- `docs/plan/suivi.md` et le fichier du module ne sont pas modifiés sur cette branche.
- Base jetable encore peuplée sur le poste. Rien de réel.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
2. Push et PR par le chef.
3. Si le chef retient la question 1 : mesurer bcrypt natif, à part, sans réécrire les routes.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\exp-08-mesure-performance" push -u origin etude/exp-08-mesure-performance
gh pr create --base main --head etude/exp-08-mesure-performance --title "EXP-08 : ou passe le temps des routes" --fill
```

## Prompt de reprise

```text
Tu reprends EXP-08 (mesure de performance) du chantier EXP, sur la branche
etude/exp-08-mesure-performance, dans le dossier
..\travaux-planner\exp-08-mesure-performance.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/exp-08-mesure-performance.md
et cette fiche (docs/sessions/2026-12-16-etude-exp-08-mesure-performance.md).
Fait : jeu fictif (2 000 étudiants, 9 600 séances), mesure des 15 routes,
EXPLAIN, profil CPU, sonde du solveur. La connexion est à 413 ms à cause de
bcryptjs (environ 367 ms). Les autres routes tiennent en 11 à 51 ms.
Rust n'est pas recommandé sur le chemin des requêtes.
Reste : relecture, puis push et PR par le chef. Mesurer bcrypt natif seulement
si le chef ouvre cette fonction.
Questions en attente : question 1 (bcrypt natif), pour le chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
