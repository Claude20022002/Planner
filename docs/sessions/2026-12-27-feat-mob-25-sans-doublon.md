# Fiche de session · MOB-25, une seule place pour chaque action · 27 déc.

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), coordination Cursor |
| Branche | `feat/mob-25-sans-doublon`, empilée sur #716 : se fusionne après elle |
| Plan | avenant du 27 déc. « une seule place pour chaque action » de `docs/conception/application/mob-25-espace-du-prof.md`, décision du chef |
| État | codé ; attend la CI et le retour du chef sur iPhone |

## Fait

- Page d'une classe : bouton et feuille « Créer » retirés, ligne « Quiz » ajoutée (le quiz n'était accessible que par « Créer »), nombre d'étudiants écrit une seule fois.
- Quiz ouvert depuis une classe : en cours, déjà donnés avec « Relancer », puis les autres quiz prêts. Un quiz reçu n'est pas répété.
- Supports : un seul bouton à la fois, « Annuler », et le choix reste si aucun fichier n'est pris.
- Devoir : énoncé après la consigne, 23:59 en tête des heures puis la journée dès 8 h, « Annuler ».
- Autres écrans du prof relus (éditeur de quiz, séance, projets, service) : pas d'action en double sur un même écran.

## Vérifié

- 75 tests des écrans touchés, puis 329 des suites voisines ; ESLint sur `src` sans erreur ; neutralité.
- Paquet iPhone reconstruit avec le nouveau code. Écrans non vus sur un téléphone.

## À savoir

- #719 (devoirs allumés) teste encore « Créer » : sa base devient cette branche, tests à adapter.

## Prompt de reprise

```text
Tu reprends MOB-25, branche feat/mob-25-sans-doublon, dossier ..\travaux-planner\mob-25-sans-doublon.
Lis AGENTS.md, l'avenant du 27 déc. « une seule place pour chaque action » du plan MOB-25 et cette fiche.
Fait : code et tests. Reste : lire la CI, le retour du chef, puis fusionner après #716.
```
