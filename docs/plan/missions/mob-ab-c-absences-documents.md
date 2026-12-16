# Mission : absences avec heures et type de séance, « Semestre en cours », Mes documents hors du Compte

| | |
|---|---|
| Qui | agent de Cursor (sans éditeur), relu par le coordinateur |
| Demande | Chef, 16 déc. 2026, vers 20 h 10 (outil de questions) |
| Plan | `docs/conception/application/mob-ab-c-absences-heures-type.md` (**visé par le coordinateur**, `b9887483`) |
| Taille | S + S ; ni migration, ni droit, ni dépendance |

## Deux temps

| Temps | Branche | Dossier | Base | Quand |
|---|---|---|---|---|
| 1. Serveur : `type_seance` dans les absences | `feat/vsc-03a-absences-type-seance` | `..\travaux-planner\absences-type-seance` (jonction `backend\node_modules` posée) | `main` (`094a38c0`) + le plan | **maintenant** |
| 2. Application : ligne d'absence, bouton, Compte | `feat/mob-ab-c-absences-documents` | à créer par le coordinateur | `feat/mob-ab-c` **après la fusion de #536** (refonte intégrée) | sur message « go » du coordinateur |

Pourquoi attendre pour le temps 2 : l'écran des absences et le Compte viennent d'être refaits par la refonte (#533 à #536), qui n'est pas encore dans `feat/mob-ab-c`. Partir d'avant ferait des conflits.

## Périmètre d'écriture

- Temps 1 : `backend/services/absences/etatAbsence.js` et ses tests (`backend/tests/**/absences*`, `justificatifs*`), `docs/api/justificatifs.md`, la fiche de session.
- Temps 2 : `mobile/src/etudes/absences.js`, `LigneAbsence.jsx`, `FiltreAnneeSemestre.jsx`, `periodesFiltre.js` (lecture, ajout au besoin), `mobile/src/app/etudes/absences.jsx`, `mobile/src/app/(onglets)/compte.jsx`, `mobile/src/documents/GroupeScolarite.jsx` (suppression), `mobile/src/i18n.js` (clés de ces écrans seulement), leurs tests, la fiche de session.
- Jamais `docs/plan/suivi.md` ni `docs/plan/decisions.md`.

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 16 déc. | coordinateur | Plan court visé et commité (`b9887483`), dossier du temps 1 créé, message déposé dans la boîte de l'agent de Cursor |
