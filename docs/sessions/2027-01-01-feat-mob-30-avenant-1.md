# Session du 2027-01-01 · MOB-30, avenant 1, réunion des lots · `feat/mob-30-avenant-1`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination, dans VS Code |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-30-avenant-1` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Réunir les trois lots de l'avenant : roue, minuteur et heure (Codex), tirage et groupes (agent de Cursor), appel dans la classe (coordination).

## Plan

[mob-30-avenant-1.md](../conception/application/mob-30-avenant-1.md), validé par le chef le 1er janvier. Départ `6a21e7277`, base locale qui réunit `main`, #769, #771 et #773.

## Fait

- Lots A (`a6cec080e`), B (`b8066584d`) et C (`fe0bc04d1`) relus et réunis.
- Minuteur, application ouverte : l'alerte ne se montrait pas quand le push est coupé, comme dans deux profils de `eas.json`. Elle se montre et sonne maintenant dans tous les cas.
- Minuteur sur Android, push coupé : `app.config.js` retire l'autorisation d'alerter. Le téléphone ne la demande plus, et l'écran dit de garder l'application ouverte.
- Toucher l'alerte de fin ouvre le minuteur.
- Un refus d'envoi des groupes, arrivé après un changement de classe, ne se montre plus dans l'autre classe.
- Anciens textes du minuteur et de « Autre heure » retirés.

## Skills appliqués

- `unslop` : « Gardez l'application ouverte pour être prévenu. Ce téléphone ne peut pas afficher l'alerte. »
- `conception-mobile` : aucune demande d'autorisation quand elle ne peut pas aboutir.
- `impeccable` : mêmes composants, aucun ornement ajouté.
- `securite-droits` : une seule adresse de plus dans la liste des écrans ouverts par une alerte, sans paramètre.
- `protection-donnees` : l'alerte dit « Minuteur terminé », ni classe ni nom.
- `relecture-branche` : chaque lot lu en entier ; huit corrections au lot B, une au lot C.

## Vérifié

- Chaque correction a son test, et chacun échoue sans elle.
- ESLint sur `src` : aucune erreur.
- Suite entière du téléphone : voir la PR.

## Non vérifié

- Vrai téléphone : gestes de la roue, son écran verrouillé, sombre, 320 points, 200 %, lecteur d'écran.
- Android verrouillé : le système peut retarder l'alerte.

## Questions

| N° | Question | Proposition |
|---|---|---|
| 1 | La version Google Play bloque l'autorisation des notifications. Le minuteur n'y préviendra donc pas téléphone verrouillé. La rétablir ? | Oui, avec l'ouverture des notifications push, dans un plan à part |

## État laissé

- État, pour `suivi.md` : MOB-30 avenant 1, trois lots réunis, essai iPhone à faire.

## Reste à faire, dans l'ordre

1. Essai sur iPhone.
2. Après la fusion de #769, #771 et #773 : réunion avec `main`, puis PR.

## Commandes pour le chef de projet

Aucune : la branche part d'une base locale et ne s'envoie pas encore.

## Prompt de reprise

```text
Tu reprends MOB-30, avenant 1, réunion des lots, sur feat/mob-30-avenant-1.
Lis AGENTS.md, docs/conception/application/mob-30-avenant-1.md et cette fiche
(docs/sessions/2027-01-01-feat-mob-30-avenant-1.md).
Fait : trois lots réunis et raccordés.
Reste : essai iPhone, puis réunion avec main après #769, #771 et #773, et PR.
Règles : pas de code hors du plan validé ; suivi.md non modifié ; jamais de git push.
```
