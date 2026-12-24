# Session du 23 décembre 2026 · EDT-09 E3a

| | |
|---|---|
| Agent | Codex |
| Chantier | EDT, studio de planification |
| Branche | `feat/edt-09-e3a-lots` |
| Dossier | `..\travaux-planner\edt-09-e3a` |
| Dernier commit | `97bb8bca` (visa du plan) |

## Objectif et plan

Préparer les routes serveur « Appliquer » et « Indicateurs » selon le [plan E3](../conception/emploi-du-temps/edt-09-e3-plan-travail.md), visé par le chef le 23 décembre à 23 h 30. Le rendez-vous R-E3a-1 impose de demander une décision si le code actuel contredit le plan.

## Fait

- Lu la mission d'équipe sur la branche de coordination et vérifié les préalables E2 et E9 sur la branche de travail.
- Vérifié l'enregistrement des séances, l'historique, la version envoyée par E2 et le montage Express. La revue s'arrête au rendez-vous R-E3a-1.
- Lu l'avenant de 23 h 36 (`ab70c563`, sur `doc/edt-09-e3-plan-travail`), qui fixe le contrat des routes et attribue E3b à l'agent de Cursor. Il fixe notamment `portee=<vue>:<id>`, `volume_prevu` en séances et les champs du 409. Il reste à l'intégrer à la branche E3a.
- Seule cette fiche a été ajoutée. Le coordinateur la commite selon la consigne de mission.

## Vérifié

- Tests unitaires du studio sur le code de départ (`npm.cmd --prefix backend test -- --runInBand tests/studio-planification`) : **9 suites sur 9, 311 tests sur 311**.
- Les essais d'intégration E3a sur MySQL et les mesures SQL et de temps du lot de 50 cartes attendent l'implémentation.

## Questions au rendez-vous R-E3a-1

| N° | Constat et question | Proposition |
|---|---|---|
| 1 | Le [schéma](../../backend/migrations/sql/0001-baseline.sql) donne à `Affectations.updatedAt` une précision d'une seconde. [E2](../../backend/services/planning/studio/semaine.js) expose cette date dans `maj`, que l'avenant prend pour version. Quelle version utiliser lorsque deux écritures tombent dans la même seconde ? | Sans migration, comparer sous verrou `seance.avant.maj` et les quatre valeurs d'origine prévues au contrat. Faire viser la limite pour les modifications des autres champs et le retour à l'identique dans la même seconde. Si chaque écriture doit invalider la carte, faire viser une révision dédiée mise à jour par tous les chemins d'écriture. |
| 2 | [`enregistrerSeance`](../../backend/services/planning/seances.js) journalise l'auteur. [Le suivi](../../backend/services/planning/suivi.js) et [la réorganisation des enseignements](../../backend/services/planning/enseignements.js) modifient aussi des affectations sans écrire dans cet historique. Que rendre dans le 409 dans ces cas ? | Rendre `modifiee_par` avec le nom de l'auteur si l'historique permet l'attribution, et `null` dans les autres cas. `id_user_admin` correspond à la création de la séance par le service. |
| 3 | [`app.js`](../../backend/app.js) lit déjà le corps à 10 Mio avant le routeur du studio. Le routeur seul ne peut plus appliquer la limite de 256 Kio au corps reçu. Peut-on étendre le périmètre à `backend/app.js` ? | Exclure ce seul POST du lecteur global, comme pour les dépôts qui ont leur propre lecteur. Appliquer la limite JSON de 256 Kio dans la route et garder le plafond de 200 cartes. |
| 4 | Le contrat fixe `volume_prevu` en séances. [`suiviModules`](../../backend/services/planning/suivi.js) reçoit un identifiant de période et rend `heures_prevues` et `non_planifie` en heures. Comment compter les séances prévues entre `debut` et `fin` ? | Définir la règle à partir de la cadence et de la durée des composantes déjà utilisées par la génération. Préciser le traitement des semaines partielles et des enseignements sans cadence. |
| 5 | Le [plan du studio](../conception/emploi-du-temps/edt-09-studio-planification.md) exige une justification de forçage. Le nouveau contrat porte `forcer` et ne liste aucun champ de justification. Où passent la justification et sa trace ? | Ajouter `justification` à la carte pour le forçage et à `nouveaux_donnees` du journal, en gardant le commentaire prévu. |

## État laissé

- EDT-09 E3a attend la réponse à R-E3a-1. E2 (#608) et D1 (#599) restent les préalables indiqués dans la mission.
- Le chef tranche les écarts qui touchent le contrat de concurrence et la sécurité. Le coordinateur transmet les réponses, confirme le périmètre et commite cette fiche. La branche E3a pourra être publiée après l'implémentation et les contrôles MySQL et SQL.

## Prompt de reprise

```text
Reprends EDT-09 E3a dans travaux-planner\edt-09-e3a, branche feat/edt-09-e3a-lots.
Lis AGENTS.md, le plan EDT-09 E3 et son § 4 bis, cette fiche et les réponses au rendez-vous
R-E3a-1 dans la boîte Codex. Aucun code E3a n'a été écrit.
Reprends quand les questions de version, d'auteur, de plafond du corps, de volume
et de justification sont tranchées. Implémente E3a dans les fichiers autorisés,
puis lance les tests unitaires. L'intégration MySQL et le banc SQL sont chez
le coordinateur. Les lots QUA-19 attendent derrière E3a.
```
