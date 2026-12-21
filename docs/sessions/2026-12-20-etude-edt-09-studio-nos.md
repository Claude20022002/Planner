# Session du 2026-12-20 · EDT-09 (avenant nOS) · `etude/edt-09-studio-nos`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) |
| Chantier | EDT (bloc C du pilote), avec IAG-02 et MOT-13c |
| Dossier de travail | `..\travaux-planner\edt-09-studio-nos` |
| Dernier commit | `30ca79e7` (avant cette fiche) |

## Objectif de la session

Mission [edt-09-studio-nos](../plan/missions/edt-09-studio-nos.md) : reprendre le studio de planification d'après nOS, dans le style de Planner, et concevoir son déploiement seul pour les planificateurs. Conception seule, au visa du chef.

## Plan

La mission elle-même : relevé hors du dépôt, questions au chef, puis avenant et maquettes. Aucun code du produit.

## Fait

1. **Relevé de nOS, hors du dépôt** : `travaux-planner\etudes-hors-depot\nos-studio\releve-nos-studio.md`. Sources : l'étude 20 (#447), la transcription automatique de la vidéo de démonstration (que l'étude 20 n'avait pas pu lire), les pages publiques du site. Écran par écran, système visuel, dix points « à confirmer sur les captures », table de correspondance nOS et Planner. Le disque `G:` était indisponible : rien n'a été lu des captures ni des vidéos de Whissy.
2. **Douze questions au chef** (N1 à N12), répondues le 20 déc. à 17 h 48 : voir le § 2 de l'avenant.
3. `30ca79e7` : **avenant** [`docs/conception/emploi-du-temps/edt-09-avenant-nos.md`](../conception/emploi-du-temps/edt-09-avenant-nos.md) et **maquettes** [`docs/maquettes/studio-planification/`](../maquettes/studio-planification/index.html) (accueil, tableau du jour, Problèmes, Séance, Règles et ajouts, Publier ; charte de Planner, données fictives).

Points forts de l'avenant : quatre temps sous « Planification » ; studio en onglets (Tableau, Problèmes, Séance, Règles) avec le volet Changements et Assistant ; tableau du jour par ressource (forme nouvelle justifiée face à RI-04) ; quatre indicateurs ; règles en phrases, liste « Retirées » sans migration (une contrainte est immuable, S6) ; trois ajouts (la carte gagne les objets `groupe` et `enseignement`, appliqués dans une même transaction avec les séances) ; notes et signets partagés (une migration) ; question 46 d'IAG-02 tranchée (report et groupe réajusté appliqués et publiés ensemble, groupe enregistré avec la demande : une migration proposée) ; installation d'essai `STUDIO_SEUL` sur le serveur de la démo, base à part, aucun envoi sortant, rôle 9 avec double authentification ; cinq étapes ajoutées (N-a à N-f).

## Vérifié

- Faits du code cités dans l'avenant, relus : `Groupe` (`type_groupe`, `id_groupe_parent`, `effectif`), `Appartenir`, `configurationCourriel` (état « absent » : rien ne part), `push.js` (`PUSH_DISABLED`), paquets FullCalendar installés (aucun paquet « resource »), les six modèles de contrainte (vision F10) et S6 (contrainte immuable).
- Dépôt public : aucune capture, image, vidéo ni phrase de nOS ; aucune adresse IP ; aucune donnée réelle d'école (contrôle à la main et contrôle du commit : « Aucun secret ni donnée réelle »).
- Aucun test : aucun code.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| N1 à N12 | voir l'avenant, § 2 | répondues le 20 déc., 17 h 48 | Faites |
| N13 | « Complètement prêt avant l'essai » comprend-il l'assistant ? | **non** : l'assistant après QJE-07 (chef, 18 h 02) | Répondue |
| N14 | Dédoubler : le studio répartit-il les étudiants ? | **non** : écran des groupes, rôle 4 (chef, 18 h 02) | Répondue |
| N15 | Durée de garde des notes : fin de l'année de l'école ? | **oui** (chef, 18 h 02) | Répondue |
| N16 | Troisième migration pour la question 46 (`groupe_reajuste` sur les demandes de report) ? | **oui** (chef, 18 h 02) | Répondue |
| N17 | Questions ouvertes de la vision et d'EDT-09 (12, 16, 23, 29, 30, 33, 34, 37) : l'essai tient-il lieu de la question 16 ? | **oui** (chef, 18 h 03) ; les autres restent au visa du plan d'EDT-09 | Répondue |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 → avenant nOS écrit, **en attente de relecture du coordinateur puis du visa du chef** ; aucune ligne de code.
- Deux numéros de migration à réserver auprès du coordinateur **après le visa** : notes et signets (N-d) ; groupe du report (question 46, acceptée : N16). Le verrou (E5) reste la migration déjà prévue.
- Chantier EDT : inchangé par ailleurs.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur (skill `relecture-branche`), puis visa du chef sur l'avenant et les maquettes, (N13 à N17 répondues le 20 déc., 18 h 02 et 18 h 03).
2. Quand le disque `G:` est rebranché : compléter le relevé hors du dépôt sur les captures et les vidéos de Whissy, corriger l'avenant là où elles le contredisent (§ 11).
3. Reporter dans les plans visés les changements du § 6 (EDT-09, vision, IAG-02, MOT-13c, génération vue de l'utilisateur) ; écrire le plan d'accueil (N-e) et le plan court de l'installation d'essai (N-f).

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-studio-nos" push -u origin etude/edt-09-studio-nos
gh pr create --repo Claude20022002/Planner --base main --head etude/edt-09-studio-nos --title "EDT-09 : avenant d'après nOS et maquettes du studio" --body "Avenant docs/conception/emploi-du-temps/edt-09-avenant-nos.md et maquettes docs/maquettes/studio-planification/. Conception seule, au visa du chef. Fiche : docs/sessions/2026-12-20-etude-edt-09-studio-nos.md"
```

## Prompt de reprise

```text
Tu reprends EDT-09 (studio de planification, avenant d'après nOS) du chantier EDT,
sur la branche etude/edt-09-studio-nos, dans le dossier ..\travaux-planner\edt-09-studio-nos.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/emploi-du-temps/edt-09-avenant-nos.md (avec edt-09-studio-planification.md,
studio-planification.md et ../ia/iag-02-assistant-planification.md), les maquettes
docs/maquettes/studio-planification/ et cette fiche (docs/sessions/2026-12-20-etude-edt-09-studio-nos.md).
Le relevé de nOS est hors du dépôt : travaux-planner\etudes-hors-depot\nos-studio\releve-nos-studio.md.
Fait : relevé (sans le disque G:), questions N1 à N12 répondues le 20 déc., avenant et six maquettes (30ca79e7).
N13 à N16 répondues comme proposé (20 déc., 18 h 02 : assistant après l'essai, pas de répartition des étudiants,
notes gardées jusqu'à la fin de l'année, migration du groupe de report acceptée).
N17 répondue (18 h 03) : l'essai tient lieu de la question 16.
Reste : relecture du coordinateur, visa du chef ; relevé sur G:\usenos quand le disque
est rebranché, et corrections de l'avenant (§ 11) ; puis report des changements du § 6 dans les plans visés.
Questions en attente : aucune de l'avenant ; celles du plan d'EDT-09 et de la vision restent à leur visa.
Règles : aucun code du produit ; dépôt public (aucune capture, image, vidéo ni phrase de nOS, aucune IP,
aucune donnée réelle) ; questions avant toute supposition ; fiche de session à jour en fin de session,
suivi.md non modifié ; jamais de git push ; aucun co-auteur Claude dans les commits ; écrire au chef en français.
```
