# Session du 24 décembre 2026 · EDT-09 E3a

| | |
|---|---|
| Agent | Codex |
| Chantier | EDT, studio de planification |
| Branche | `feat/edt-09-e3a-lots` |
| Dossier | `..\travaux-planner\edt-09-e3a` |
| Dernier commit | `6924bde3` |

## Objectif

Mettre en œuvre `POST /api/studio-planification/lots` conformément au [plan E3 visé et à son § 4 bis](../conception/emploi-du-temps/edt-09-e3-plan-travail.md). Le chef a fixé l'unité de « Séances placées » à 00 h 06. La route des indicateurs rendra `heures_prevues` et sera codée après le POST.

## Fait et vérifié

- Traité la réponse de 00 h 00 à R-E3a-1. Le verrou de séance précède la comparaison de `maj` et des quatre valeurs d'origine. L'auteur du 409 peut être nul. Le plafond porte sur l'en-tête `Content-Length` et le nombre de cartes. Une carte forcée requiert une justification de 3 à 500 caractères après suppression des espaces aux extrémités.
- Comparé le contrat du POST aux gardes, à l'évaluateur partagé et aux appelants de l'écriture de séance. Trois questions ont été déposées dans la boîte Codex. Le rendez-vous R-E3a-1 suspend l'écriture du code produit jusqu'à leur résolution.
- `npm.cmd --prefix backend test -- --runInBand tests/studio-planification` sur le code existant. **9 suites, 311 tests réussis**. Les tests d'intégration E3a et les mesures SQL attendent l'implémentation.

## Questions transmises

| N° | Écart | Proposition |
|---|---|---|
| 1 | La garde commune renvoie `DROIT_REQUIS`. Le contrat du lot exige `droit_manquant`. | Autoriser une option de réponse de la garde commune et l'utiliser sur le POST du studio. Le coordinateur doit confirmer le fichier supplémentaire. |
| 2 | L'exemple présente un conflit de salle non forçable. L'écriture historique permet de le forcer. Le verdict partagé marque une référence introuvable comme bloquante, sans la déclarer explicitement non forçable. | Faire confirmer les bloquants forçables dans E3. Refuser le forçage des références introuvables et des dépassements de capacité maximale. |
| 3 | Les écrans historiques notifient depuis leurs appelants. Le service d'écriture n'envoie déjà aucune notification. | Ajouter la transaction extérieure et appeler seulement l'écriture depuis le studio. Vérifier l'absence de notification et de publication en intégration. |

## État laissé

- `POST /lots` attend les réponses de contrat. Le coordinateur doit aussi commiter cette fiche selon la consigne de mission.
- `GET /indicateurs` suit le POST. `suiviModules` accepte un identifiant de période et applique l'ancien filtre par rôle. Le complément au rapport propose de lire `Enseignement.heures_prevues` en bloc dans la portée ADM-01, au prorata des jours calendaires couverts, et demande au coordinateur de confirmer le périmètre des vues salle et enseignant.
- Le code produit et les tests E3a restent à écrire. L'intégration MySQL et le banc SQL sont à la charge du coordinateur après l'implémentation.

## Prompt de reprise

```text
Reprends EDT-09 E3a dans travaux-planner\edt-09-e3a sur feat/edt-09-e3a-lots.
Lis AGENTS.md, le plan EDT-09 E3, son § 4 bis, cette fiche et les messages de la
boîte Codex. Les précisions du 24 décembre à 00 h 00 règlent R-E3a-1. Vérifie
aussi les réponses aux questions sur le corps du 403, les bloquants forçables
et la notification, déposées à 00 h 05. La base a 311 tests du studio verts.
Quand le contrat est tranché, implémente POST /lots et ses tests dans le
périmètre autorisé. Puis branche GET /indicateurs sur heures_prevues selon la
décision du chef à 00 h 06 et les réponses sur les vues salle et enseignant.
Le coordinateur commite les fichiers et lance l'intégration MySQL et le banc.
```
