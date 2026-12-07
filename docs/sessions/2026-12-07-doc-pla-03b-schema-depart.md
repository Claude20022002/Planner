# Session du 2026-12-07 · PLA-03b · `doc/pla-03b-schema-depart`

| | |
|---|---|
| Fait par | Qoder (agent du coordinateur) |
| Chantier | PLA |
| Dossier de travail | `.travaux\pla-03b-schema-depart` (dépôt `plan_B_projet_PACTE`) |
| Dernier commit | `<sha court>` |

## Objectif de la session

Écrire la conception de PLA-03b (schéma de départ), seule fonction libre d'un chantier ouvert après le gel du pilote, à partir des onze réponses du chef du 2026-11-15 et de la mission [pla-03b.md](../plan/missions/pla-03b.md). Aucun code dans cette session.

## Plan

- Conception : [pla-03b-schema-depart.md](../conception/plateforme/pla-03b-schema-depart.md), en attente de validation.
- Décisions du chef reprises : fichier SQL généré par un script Node, chargé quand la base n'a aucune table, figé et régénéré à la demande ; test d'équivalence strict ; bases jetables `planner_migrations_test` et `planner_depart_test` ; commande `npm run schema:depart`.
- Décisions de mise en œuvre tranchées dans la conception (§ 3, Q-1 à Q-6) : génération en Node plutôt que `mysqldump` ; connexion dédiée avec `multipleStatements` pour jouer le fichier ; `SequelizeMeta` rempli par le fichier ; `NOW()` pour les deux dates de la ligne d'identité ; photographie de base partagée entre générateur et test ; message de démarrage écrit par `server.js`.

## Fait

- La conception, 209 lignes, sections 1 à 11 du modèle (7 bis et 7 ter comprises).
- Le lien dans [docs/conception/README.md](../conception/README.md), ligne du dossier `plateforme/`.

## Vérifié

- Aucun test lancé : la session n'écrit que de la documentation, conformément au rituel (conception → visa du chef → code).
- Constats de lecture qui fondent le plan : 83 migrations (0001 à 0109) ; `runMigrations()` appelé par `server.js` (ligne 59) et `resetDatabase` (ligne 50 de `testApp.js`) ; `migrateurPour()` appelé par `baseNeuve.test.js` et huit tests « deux écoles », donc hors du nouveau chemin ; `backend/config/db.js` sans `multipleStatements` ; `backend/migrations/sql/` ne contient que `0001-baseline.sql` ; aucun dossier `backend/tests/schema/` ; aucune commande `schema:depart`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Les onze réponses du 15 nov. suffisent-elles à écrire le plan sans nouvelle question au chef ? | oui, sauf six points de mise en œuvre que le plan tranche lui-même (Q-1 à Q-6), sans changer aucune réponse | tranché |
| 2 | Qui inscrit la ligne UIX-01 de la réponse 8 dans `decisions.md` et `docs/plan/modules/UIX-interface.md` ? | le chef et le coordinateur : ces fichiers ne sont pas dans le périmètre de cette session ; le texte exact est au § 11 du plan | au chef et au coordinateur |
| 3 | Qui passe PLA-03b à « en cours » dans `suivi.md` ? | le coordinateur, qui tient `suivi.md` | au coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : PLA-03b → conception écrite, en attente de validation.
- Chantier PLA : 2 fonctions en cours côté code (PLA-03b conception, PLA-05 possible après PLA-03) ; le reste dépend du serveur (EXP-02b/03/04/05) ou d'un module en pause (PLA-04 pour EXP-08).

## Reste à faire, dans l'ordre

1. Le chef valide la conception (ligne « Validé ») et le coordinateur pose PLA-03b à « en cours » dans `suivi.md`.
2. Sur `feat/pla-03b-schema-depart`, le code, dans l'ordre du § 9 : photographie et générateur, fichier, chargeur, test d'équivalence, bascule de `resetDatabase`.
3. Relecture du coordinateur, puis PR.

## Commandes pour le chef de projet

```powershell
git -C ".travaux\pla-03b-schema-depart" push -u origin doc/pla-03b-schema-depart
gh pr create --base main --head doc/pla-03b-schema-depart --title "PLA-03b : conception du schéma de départ" --fill
```

## Prompt de reprise

```text
Tu reprends PLA-03b (schéma de départ) du chantier PLA, sur la branche doc/pla-03b-schema-depart,
dans le dossier .travaux\pla-03b-schema-depart.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la conception
docs/conception/plateforme/pla-03b-schema-depart.md et cette fiche (docs/sessions/2026-12-07-doc-pla-03b-schema-depart.md).
Fait : la conception et son lien dans docs/conception/README.md ; aucun code.
Reste : validation par le chef, puis le code dans l'ordre du § 9 de la conception.
Questions en attente : la ligne UIX-01 de la réponse 8 (au chef et au coordinateur), PLA-03b à « en cours » dans suivi.md.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md et decisions.md non modifiés ; jamais de git push.
```
