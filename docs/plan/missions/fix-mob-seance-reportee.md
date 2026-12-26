# Mission · Une séance se dit « Reportée », jamais « Annulée », et n'apparaît qu'une fois

| | |
|---|---|
| Demande | chef, 26 déc. 2026, pendant son essai sur iPhone : « Un cours peut être reporté, pas annulé. […] il ne faut pas doubler la carte dans la section du jour pour mettre annulé, mais simplement la même carte grisée et marquée reportée » |
| Branche | `fix/mob-seance-reportee`, depuis `origin/main` |
| Dossier | `..\travaux-planner\fix-mob-seance-reportee` |
| Taille | S, sans migration |
| Coordination | Cursor |

## Constat

1. **Le doublon vient du serveur.** Quand un emploi du temps est régénéré, `services/generation/timefold/deploiement.js` passe les anciennes séances à `annule`, puis crée les nouvelles. `SnapshotService.js` fait de même au changement de version. Les routes du téléphone rendent les annulées : l'ancienne séance s'affiche « Annulée » à côté de la nouvelle, au même horaire. Relevé dans la base d'essai : 1 404 séances remplacées, 74 sur 148 pour un seul étudiant, et aucune vraie annulation. Le tableau de bord et l'emploi du temps de l'étudiant sur le site lisent la même route `/moi` et montrent le même doublon (relevé de la session, 26 déc.) ; les autres routes du site écartent les `annule`.
2. **Le mot et l'aspect viennent de l'application.** Une séance qui n'a pas lieu est barrée, rouge et dite « Annulée ».

Les vraies annulations passent par `enregistrerSeance`, qui écrit une ligne `annulation` dans `HistoriqueAffectations` ; les remplacements en masse n'en écrivent pas. C'est une piste pour les distinguer sans migration, à vérifier sur tous les chemins (studio compris).

## À faire

1. **Serveur** : `/emplois-du-temps/moi` et `/emplois-du-temps/enseignant/moi` ne rendent plus une séance remplacée par une régénération ou un changement de version. Une séance vraiment retirée par l'administration reste rendue. Ne pas changer les données, ni les autres routes.
2. **Téléphone** : une séance `annule` ou `a_reprogrammer` garde **une seule carte, à sa place, grisée, avec la mention « Reportée »** (« Rescheduled » en anglais). Ni barrée, ni rouge. Partout où elle se voit : Planning (semaine en grille, liste par jour, mois), accueil, fiche de la séance.
3. Dans la grille, le bloc porte aussi la mention, et le lecteur d'écran la dit : aujourd'hui, l'étiquette du bloc ne dit pas l'état.
4. La fiche ne dit plus « Cette séance n'aura pas lieu », mais qu'elle est reportée et que la nouvelle date sera communiquée.

Au chef, sans changement d'ici sa réponse :
- une séance déplacée à une date connue (`reporte`) reste une carte normale à sa nouvelle date, avec la mention « Reportée » ;
- le mot « Annulée » du site, des notifications, des courriels et de l'agenda.

## Fichiers permis

- `backend/services/planning/monEmploiDuTemps.js`, `backend/services/planning/edtEnseignant.js`, un fichier nouveau à côté si la règle est commune, et leurs tests.
- `mobile/src/semaine/`, `mobile/src/seance/EnteteSeance.jsx`, `mobile/src/i18n.js` (statuts et `fiche` seulement), et leurs tests. `shared/i18n/` n'est pas modifié : il sert aussi au site.
- Le plan court dans `docs/conception/application/`, la fiche de session, la ligne de `MOB-application.md`.

Tout autre fichier : le demander.

## Règles

- Plan court d'abord, commité seul, puis visa de la coordination de Cursor. Aucun code avant.
- Un test de régression par défaut : une régénération ne laisse plus de doublon ; une vraie annulation reste visible ; la carte grisée porte « Reportée » ; la grille le dit au lecteur d'écran.
- Le chef essaie l'application sur ce poste : Docker, le serveur sur 5000 et Metro sur 8200 sont à lui. Ne pas y toucher. Jest ciblé, un seul worker, mémoire regardée avant ; les tests d'intégration du serveur se lancent plus tard, au signal de la coordination, ou dans la CI.
- `verifier-neutre` avant de finir, aucun push, aucun co-auteur, `suivi.md` non modifié.

## Suivi

| Date | Fait | État |
|---|---|---|
| 2026-12-26 | mission écrite | plan court à faire |
| 2026-12-26 | plan court `c800cb29` visé : trois questions acceptées (`InfosSeance.jsx`, option passée par la route `/moi`, vraie annulation remplacée au même horaire), cinq conditions. Défaut d'`activateSnapshot` transmis à VS Code | code en cours |

## Relecture du 26 déc., 16 h : à corriger

Code relu et accepté à `06ad9adb9`, PR #701 en brouillon. **La CI a trouvé un défaut** : 3 échecs sur 579 dans `seancesRemplacees.test.js`. `annuleesParDecision` donne `Invalid JSON path expression` sur MySQL, donc `/moi` répond 500 dès qu'une séance générée est vraiment annulée. Le test sur modèles simulés ne pouvait pas le voir. Correctif demandé à l'agent, sur la même branche.

## Réponses du chef, 26 déc.

- Une séance déplacée à une date connue s'affiche **seulement à sa nouvelle date** : c'est déjà ce que fait #701.
- « Reportée » remplace « Annulée » aussi sur le site, dans les notifications, les courriels et l'agenda : mission à part, `fix-seance-reportee-partout.md`.
