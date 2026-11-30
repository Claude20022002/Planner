# VIT-26b · Figurines modelées dans Blender

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) |
| Branche | `etude/vit-26b-blender`, depuis `a93d8bd5` |
| Rédigé par | Codex, le 30 novembre 2026 |
| Autorisation de l’essai | Demande du chef du 30 novembre consignée dans la fiche de mission VIT-26, section VIT-26b |
| Visa de la planche | Attend le chef après comparaison des pistes |

## Objet

Produire un enseignant fictif original, de face et de trois quarts, en PNG transparent de 512 × 512 px. L’élève, si réalisé, réemploie les mêmes formes et le même éclairage. Les références guident les volumes arrondis, les proportions élancées et la douceur du rendu. Le visage, la pose, les couleurs et les accessoires sont dessinés pour cet essai.

## Méthode et paramètres

- La silhouette est construite à partir de maillages subdivisés. Le profil du vêtement suit des sections elliptiques. Les mêmes sections, le long d’un axe courbe, dessinent jambes et manches. Cheveux, chaussures et visage sont modelés en volume.
- Les jeux de paramètres donnent à chaque rôle sa palette mate, sa coiffure, sa pose et son accessoire. L’enseignant porte une veste bleu pétrole sur un haut écru et présente un carnet fermé. L’élève porte un pull mauve et un sac à dos. Les valeurs sont celles de la maquette.
- Trois sources diffuses éclairent le personnage. La caméra orthographique garde la même échelle aux deux angles. Cycles calcule les images sur CPU avec débruitage et gestion des couleurs AgX. Le chronomètre mesure chaque appel de rendu, écriture du PNG comprise.
- Les PNG RGBA sont les originaux de revue. Les WebP dérivés, de même taille, utilisent le mode mixte avec conservation de l’alpha. La mesure se fait sur les fichiers encodés avec Pillow, autour de 12 Ko par vue pour comparaison avec VIT-26.

## Vérification

Contrôler les dimensions, la transparence, l’absence de recadrage et les silhouettes sur fond clair. Relever le temps et la taille pour chaque vue. Les fichiers vont dans `boites/ressources/vit-26/blender/` avec une planche de revue et la commande utilisée. Le dépôt reçoit le plan, le script et la fiche de session.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' -b --factory-startup -t 8 --python-exit-code 1 -P '.\vitrine\outils\personnages\rendre.py' -- '..\boites\ressources\vit-26\blender' --role tous
```

## Exigences et limites

L’essai concerne une image décorative de la vitrine publique, utilisable quel que soit le type d’établissement. Les contextes EP-18 relatifs à l’appareil de l’élève et à l’équipement de la salle sont sans objet. Pour une connexion lente, l’étude [M12/N1](../../etude-marche/14-reprendre-et-depasser.md) impose le contrôle EP-19 à l’intégration. La mesure du WebP donne le coût du fichier seul. Le plafond de 200 Ko transférés se vérifie sur chaque page FR et EN après pose.

Les personnages sont statiques. Un futur mouvement nécessiterait un squelette et un travail sur les articulations. Le choix de la famille et son usage sur le site attendent le visa du chef.
