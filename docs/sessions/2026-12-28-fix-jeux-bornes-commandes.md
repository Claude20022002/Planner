# Session du 2026-12-28 · JEU · `fix/jeux-bornes-commandes`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | JEU |
| Dossier de travail | `..\travaux-planner\fix-jeux-bornes-commandes` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Donner au jeu du terminal Linux des limites fixes, les mêmes sur le site, sur le téléphone et au serveur, avec le contrôle strict des entrées (règle du chef du 28 décembre 2026).

## Plan

Correctif court, validé par le chef le 28 déc. et transmis par la coordination.

- **Tailles** : un fichier simulé, une sortie ou une variable tient dans 64 Kio ; un motif de recherche, dans 1 000 caractères.
- **Calcul** : chaque commande compte ce qu'elle lit et écrit. Une partie dispose de 500 000 pas, machines distantes comprises.
- **Recherche** : `grep` et `find -name` lisent chaque caractère une seule fois (`shared/terminal/motif.js`). Les références (`\1`) et les conditions de contexte (`(?=…)`) ne sont pas gérées : la commande le dit.
- **Règle du compte** : toute lecture d'un dossier entier passe par `nomsDe` ou `nomsTries` (un pas par nom, le tri en plus) ; chaque argument d'une commande a un coût fixe ; ce qu'une commande affiche, l'environnement, la préparation d'un motif et la création d'une machine distante se comptent dans la même mesure. Une fois la limite atteinte, plus rien n'est préparé.
- **Envois** : 120 réussites par quart d'heure et par compte.
- **Ce qui ne change pas** : les défis, leurs solutions, les points, les réponses des routes, la base. Aucune migration.

## Fait

- `shared/terminal/limites.js` et `motif.js`, branchés dans `moteur.js` et `jeu.js`.
- La limite d'envois dans `backend/routes/jeuxRoutes.js`.
- Le fichier du module JEU.

## Vérifié

- Tests du terminal, sans base (`tests/utils/terminal.test.js` et `terminalLimites.test.js`) : 184 réussis sur 184. Chacun des 66 défis du catalogue se résout avec moins d'un cinquantième du calcul permis (6 159 pas au plus). Dans chaque défi, 300 commandes ordinaires (`ls`, `cd`, `cat`, `grep` sur ses fichiers) en prennent moins de la moitié (231 821 pas au plus).
- Mesuré à part : une partie de 300 commandes dont deux sur cinq cherchent dans tout le dossier personnel (`grep -r`, `find .`) atteint la limite dans 30 défis sur 66, au plus tôt à la 264e commande. « Recommencer » remet le compte à zéro.
- Tests du téléphone sur les jeux (`jeux`, `sessionJeu`) : 11 réussis sur 11.
- ESLint sur le serveur : 0 erreur. `verifier-neutre` et `verifier-sensible` : verts.
- **Jamais joué**, il demande MySQL : le test ajouté à `tests/integration/jeux.test.js`. La coordination le joue plus tard, sur une base commune.

## Questions

Aucune.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : correctif prêt, à relire puis à fusionner par le chef.
- `backend\node_modules` et `mobile\node_modules` sont des jonctions : les retirer (`cmd /c rmdir`) avant de supprimer le dossier.

## Reste à faire, dans l'ordre

1. Relecture, puis push par la coordination, CI, fusion par le chef.

Amélioration possible, à part de ce correctif et sans condition pour sa fusion : faire le calcul d'une partie hors du processus principal du serveur. Un plan court serait à valider.

## Commandes pour le chef de projet

La coordination pousse la branche et ouvre la PR.

## Prompt de reprise

```text
Tu reprends le correctif « limites du terminal », sur la branche fix/jeux-bornes-commandes,
dans le dossier ..\travaux-planner\fix-jeux-bornes-commandes.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md et cette fiche
(docs/sessions/2026-12-28-fix-jeux-bornes-commandes.md).
Fait : les limites, la recherche, la limite d'envois, les tests. Reste : lire la CI, corriger ce qu'elle signale.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; fiche de session à jour ; suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
