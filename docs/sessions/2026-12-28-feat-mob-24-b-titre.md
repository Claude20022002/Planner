# Session du 2026-12-28 · MOB-24, lots B et C · `feat/mob-24-b-titre`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | MOB, avec COU |
| Dossier de travail | `..\travaux-planner\mob-24-b-titre` |
| Dernier commit | `c8ca1a453` (plan), `97dfc8461` (fiche), puis le visa noté |

## Objectif de la session

Écrire le plan court des lots B (serveur) et C (saisie par le prof), d'après `main` à c003fa528, et le faire viser avant de coder.

## Plan

[MOB-24, avenant du 28 déc.](../conception/application/mob-24-page-du-cours.md)

## Fait

- `c8ca1a453` : avenant du 28 décembre, avec ce qui existe, ce qui reste, les fichiers, les tests et trois questions au chef.

Aucun code.

## Vérifié

- Fichiers du lot B comparés à #724, #710 et #709 : aucun fichier commun. COU-16, lot 3, n'avait pas encore de commit.
- `node scripts/verifier-neutre.mjs` : vert.
- Aucun test lancé : rien n'a changé dans le code, et la coordination a demandé d'attendre à cause de la mémoire du poste.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 8 | Copie : une section du même titre existe déjà dans l'autre groupe | proposition : remplir la nature et l'objectif s'ils sont vides, ne jamais remplacer | au chef |
| 9 | Copie : que copie-t-on ? | proposition : toutes les sections, avec titre, nature, objectif, état masqué et dates ; ni support ni devoir | au chef |
| 10 | Quel mot lit le prof ? | proposition : « Section » partout | au chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-24, lots B et C → titre et filtre `cours` visés le 28 déc., à coder au signal ; copie et lot C en attente du chef
- Chantier MOB : lots B et C de MOB-24 à coder

## Reste à faire, dans l'ordre

1. Réponses du chef aux questions 8 à 10, à envoyer à la coordination.
2. Lot B, au signal de la coordination, après les tests de #714 et #710 : titre et filtre d'abord ; la copie dans un commit à part, après les réponses 8 et 9.
3. Lot C : refaire la liste des fichiers et demander le visa, après la fusion du lot 3 de COU-16, jamais en même temps que COU-15.

## Commandes pour le chef de projet

Rien à pousser avant le visa. Ensuite, la coordination relit et pousse.

```powershell
git -C "..\travaux-planner\mob-24-b-titre" push -u origin feat/mob-24-b-titre
```

## Prompt de reprise

```text
Tu reprends MOB-24, lots B et C (titre et sections du prof), sur la branche feat/mob-24-b-titre,
dans le dossier ..\travaux-planner\mob-24-b-titre.
Lis d'abord ..\travaux-planner\hors-depot\reprises-2026-12-28\regles-communes.md, AGENTS.md,
l'avenant du 28 déc. de docs/conception/application/mob-24-page-du-cours.md et cette fiche
(docs/sessions/2026-12-28-feat-mob-24-b-titre.md).
Fait : le plan court ; titre et filtre visés par la coordination le 28 déc. Aucun code.
Reste : le lot B (titre, filtre des projets, copie des sections), puis le lot C (saisie).
Questions en attente : 8, 9 et 10, au chef ; elles ne bloquent ni le titre ni le filtre.
Première action : te présenter à « Coordination Cursor pour Planner », lui donner les réponses du chef
et demander le signal de départ ; prendre main s'il a avancé ; recomparer les fichiers avec les PR ouvertes.
Aucun node_modules dans ce dossier : n'installe rien, la coordination dira quelle jonction prendre.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
