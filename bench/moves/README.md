# Banc de déplacements MOT-14 (CX-18 et CX-18b)

Depuis le dossier de travail, avec Java 17 et les dépendances Python du banc.

```powershell
New-Item -ItemType Directory -Force .local/cx18
..\bench-venv\Scripts\python.exe -m bench.moves --profil-prive ..\donnees-terrain\prepared\private_higher_ed.json --graine 1 --graine 2 --graine 20 --oracle 1000 --out .local/cx18/recette-cx18b.jsonl
..\bench-venv\Scripts\python.exe -m pytest -q bench/moves
```

La commande couvre S3 à S5 serrés et le supérieur privé 300 serré, 800 moyen et 2 000 serré. Elle accepte seulement les graines 1 à 99. Chaque série part du planning rendu par le noyau en mode faisabilité, avec le témoin du générateur comme départ. Les 20 gestes alternent cible au hasard, créneau préféré, case déjà occupée par une autre séance et nouvelle position verte ou orange. Pour ce quatrième geste, le banc visite les séances mobiles dans un ordre aléatoire et tire une cible dans la première grille qui en offre une. Un geste rouge laisse le planning intact. Les autres sont validés par le banc pour jouer les gestes suivants sur le planning résultant.

Le générateur du supérieur privé fournit des indisponibilités. Pour exercer aussi le geste vers un créneau préféré, le banc ajoute un vœu synthétique par enseignant qui dispose d’une autre heure compatible pour au moins une de ses séances. Le tirage est déterministe par graine et l’empreinte du problème est recalculée.

La grille contient tous les couples créneau-salle, et les positions sans salle pour le distanciel. Le noyau retire temporairement la séance, pose et retire chaque position, puis restaure le placement initial. La couleur et la liste des règles portent sur ce qui s’aggrave par rapport au planning courant. Le rouge signale une règle dure, l’orange une règle moyenne ou souple, et le vert indique qu’aucune règle ne s’aggrave. Perdre un vœu préféré compte comme une aggravation. Ces couleurs sont une convention locale du banc.

Chaque ligne JSONL décrit le geste, son verdict et ses règles. La latence mesure l’aller-retour jusqu’à la grille du geste retenu, décodage compris. La première grille inclut le démarrage Java et le chargement N1. L’export, la compilation et la production du planning de départ sont effectués auparavant. Après 30 calculs de grille d’échauffement, le processus mesure les 20 gestes. Le p95 est la valeur de rang `ceil(0,95 × N)` des mesures chaudes. Le bilan rend le p95 et les gestes acceptés par scénario et type de geste. Les mesures sont locales au poste qui lance la commande.

L’oracle tire ses positions sans remise par couleur parmi les grilles des gestes mesurés. Pour une recette de 1 000 positions, il réserve au moins 200 vertes et 200 orange selon les positions disponibles, puis complète avec les rouges et, si besoin, avec les autres couleurs. Le bilan indique les effectifs disponibles et vérifiés par couleur. Chaque position tirée est vérifiée sur le planning juste avant son geste. Le test de dérive compare toutes les grilles à celles d’un noyau neuf après 15 déplacements acceptés sur S3 serré.
