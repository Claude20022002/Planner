# Session du 2027-01-01 · Lot du téléphone · `feat/mob-30-avenant-1` (2)

| | |
|---|---|
| Fait par | Session de coordination de Cursor |
| Chantier | MOB, COU |
| Dossier de travail | `..\travaux-planner\mob-30-avenant-1` |
| Dernier commit | `cfaa75ab5` (code) |

## Objectif de la session

Réunir en une PR tout ce que le chef veut essayer en une fois sur le téléphone, avec le serveur et le site qui vont avec.

## Plan

Chaque partie suit son plan validé. La réunion n'ajoute aucune fonction, seulement les corrections de relecture.

| Partie | PR contenue |
|---|---|
| MOB-29, étape 1 : image d'une question | #767 |
| MOB-30 et avenant 1 : outils du prof, tirage, roue, appel depuis la classe | #769 |
| COU-20 : « Je suis perdu » (migration 0141) | #771 |
| COU-19 : nature du travail | #773, #774 |
| COU-21 et avenant 1 : supports (migration 0149) | #775, #776, #777, #778 |
| Alertes | #779 |
| COU-22, lots 0 et 1 : appel | #780 |

## Fait

- Réunion des branches. Conflits : documentation de l'API, registre des traitements, session du téléphone, textes du site. Les deux apports sont gardés partout.
- `cfaa75ab5`, corrections de relecture :
  - serveur : un brouillon ne va plus dans la Bibliothèque (409 `SUPPORT_BROUILLON`) ; `visible` n'accepte que les booléens ;
  - site : un nouveau choix n'efface plus un lot en pause, avec « Abandonner ces fichiers » ; un nom long passe à la ligne ;
  - téléphone : « Arrêter » coupe aussi un lien ; deux retraits rapides tiennent ; « Nouveau service proposé » ouvre Mon service ; la notification qui lance l'application ouvre son écran, et attend la connexion s'il n'y a pas de session.

## Skills appliqués

- `relecture-branche` : par Codex (#776, #778) et l'agent de Cursor (#777, #779) ; leurs défauts confirmés sont corrigés ici.
- `securite-droits` : garde du brouillon et booléens stricts, avec tests de refus sur les deux chemins de stockage.
- `protection-donnees` : registre T-09 réuni (descriptif et signaux), rien d'autre n'est ajouté.
- `modern-web-guidance`, `impeccable`, `conception-mobile` : appliqués par les fiches de chaque partie ; ici, un bouton et un retour à la ligne dans les formes en place.
- `unslop` : textes et commentaires courts.

## Vérifié

- Téléphone : 2 361 tests verts. Site : 718. Serveur sans base : 3 098 avant les corrections, le reste à la CI.
- Avec base : espace de cours et « Je suis perdu », verts. Sans la garde du brouillon, le nouveau test échoue sur les deux chemins.
- Pas d'essai sur un téléphone : le chef essaie l'ensemble après la fusion.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Un prof peut-il mettre un brouillon dans la Bibliothèque ? | Non par prudence, à confirmer par le chef | codé ainsi |

## État laissé

- Après la fusion, fermer les PR contenues, avec un mot.
- Retour arrière de 0149 : garder la colonne. La descente refuse de partir s'il reste un descriptif.

## Reste à faire, dans l'ordre

1. CI, relecture des parties restantes, fusion.
2. Essai du chef, puis version des testeurs.

## Prompt de reprise

```text
Tu reprends le lot du téléphone du 1er janvier, branche feat/mob-30-avenant-1,
dossier ..\travaux-planner\mob-30-avenant-1. Lis AGENTS.md et cette fiche.
Reste : CI, fusion, essai du chef, version des testeurs avec son accord.
```
