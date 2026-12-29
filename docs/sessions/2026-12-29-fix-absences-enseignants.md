# Session du 2026-12-29 · Absences des enseignants · `fix/absences-enseignants`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | EDT, avec MOB pour l'écran du téléphone |
| Dossier de travail | `..\travaux-planner\fix-absences-enseignants` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Poser les règles d'une absence d'enseignant décidées par le chef le 28 décembre : durée, délai de déclaration, lecteurs du motif, durée de conservation.

## Plan

Plan court, d'après les décisions du chef du 28 décembre.

1. Absence déclarée pour soi : 60 jours au plus, et au plus tard 30 jours après son début.
2. Absence déclarée pour un enseignant par qui traite les changements : 366 jours au plus.
3. Motif : un texte de 500 caractères au plus. Deux absences d'une même personne ne se recouvrent pas. Qui traite l'absence d'un enseignant peut redonner la même période pour en retrouver les séances : rien ne s'écrit.
4. La raison d'une indisponibilité est lue par l'enseignant et par qui a le droit `changements.traiter`. La planification, les réservations et les examens lisent « absence déclarée » ou « indisponibilité déclarée ». La notification annonce l'absence sans son motif.
5. La raison s'efface 12 mois après la fin de la période, et à l'anonymisation. La ligne reste.

## Fait

- `shared/absences.js` : limites et contrôle des dates, lus par le serveur, le site et le téléphone.
- `backend/services/enseignants/absences.js` : contrôle des champs reçus, écriture sous verrou, effacement quotidien par école.
- `backend/services/enseignants/raisonIndisponibilite.js` : qui lit la raison, et ce que lisent les autres.
- Site et téléphone : dates bornées dans le calendrier, une aide sous le motif dit qui le lit et demande de n'écrire aucun détail de santé. Le téléphone dit pourquoi une absence est refusée.
- Registre des traitements (T-04) et page du module MOB à jour.

Aucune migration. Un téléphone déjà installé garde le même envoi (`date_debut`, `date_fin`, `motif`). Un refus répond 400, qu'il sait déjà afficher.

## Skills appliqués

- `securite-droits` : liste fermée de champs, enseignant pris dans la session, un test par refus, écriture sous verrou.
- `protection-donnees` : durée, effacement par école et à l'anonymisation, journal avec un nombre seulement, registre à jour.
- `unslop` : textes courts, sans tiret, un seul mot par chose.
- `conception-mobile` : la limite est écrite sous le champ, les jours interdits sont fermés dans le calendrier. Aucune animation ajoutée.
- `impeccable` : composants et couleurs existants, aucun élément nouveau ; champs du formulaire des imprévus alignés en haut.
- `modern-web-guidance` : guide des formulaires, d'où les bornes natives `min`, `max` et `maxlength`, et l'aide toujours visible.
- Skills `expo-*` et `react-native-best-practices` : sans objet, ni navigation, ni animation, ni liste touchées.

## Vérifié

- Serveur, sans base, suite entière : 2 398 tests sur 2 398 (175 fichiers), dont les refus de l'absence dans `tests/unit/absences.test.js`.
- Serveur, avec une base MySQL jetable : 302 tests sur 302, dans les treize fichiers touchés ou voisins. `desactivation.test.js` rejoué après son dernier changement : 15 sur 15.
- Téléphone, suite entière : 2 002 tests sur 2 002 (238 fichiers).
- Site, tests unitaires : 640 sur 640. Un premier passage donnait 28 échecs, dus à une jonction `node_modules` créée avec « c: » au lieu de « C: » : React était chargé deux fois. Jonction refaite, suite rejouée en entier.
- Après l'ajout du 29 décembre (qui traite l'absence redonne la période sans rien écrire) : 19 tests sur 19 dans `tests/unit/absences.test.js`, et 47 sur 47 avec une base MySQL jetable, dans cinq fichiers (`imprevus`, `desactivation`, `margeCapacite`, `seancesRemplacees`, `push`). Suite entière du serveur sans base rejouée ensuite, en six parts : 2 399 sur 2 399 (175 fichiers). Les suites du téléphone et du site datent d'avant cet ajout, qui ne touche que le serveur.
- ESLint : 0 erreur sur le serveur, `src` du site et `src` du téléphone. `verifier-neutre` et `verifier-sensible` passent.
- Pas lancés : les autres tests avec base, les parcours du site. Ils restent à la CI.
- Pas vus : l'écran du téléphone et les deux formulaires du site.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Où la personne qui réorganise les cours lit-elle le motif ? Le serveur le lui donne, mais aucun écran du site ne l'affiche. Proposition : l'ajouter à la page Imprévus, dans une tâche à part. | Oui (chef, 29 déc.) | plan à valider, tâche à part |

## État laissé

- Règles des absences : codées. Relues par la coordination, avec l'ajout du 29 décembre : bon. Rien n'est poussé.
- Plan de l'écran du motif (EDT-12) : branche `etude/edt-absences-declarees`, en attente du « validé » du chef.
- Conflit avec #709 sur deux imports, dans `backend/server.js` et `backend/services/desactivation/anonymisation.js`. Garder les deux versions.

## Reste à faire, dans l'ordre

1. Relecture de sécurité.
2. Envoi et fusion dans la fenêtre que le chef fixe.
3. Voir l'écran « Déclarer une absence » sur un vrai téléphone, et les deux formulaires du site.

## Commandes pour le chef de projet

À lancer dans la fenêtre fixée avec la coordination, pas avant.

```powershell
git -C "..\travaux-planner\fix-absences-enseignants" push -u origin fix/absences-enseignants
gh pr create --base main --head fix/absences-enseignants --title "Absences des enseignants : durée, délai et lecture du motif" --fill
```

## Prompt de reprise

```text
Tu reprends les règles des absences d'enseignants, sur la branche fix/absences-enseignants,
dans le dossier ..\travaux-planner\fix-absences-enseignants.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md
et cette fiche (docs/sessions/2026-12-29-fix-absences-enseignants.md).
Fait : serveur, site, téléphone, tests, registre.
Reste : retours de relecture, puis envoi dans la fenêtre du chef.
Question en attente : aucune. L'écran du motif est une tâche à part, avec son plan.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
