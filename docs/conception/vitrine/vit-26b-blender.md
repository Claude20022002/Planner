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

## Famille (VIT-26c)

Le chef a retenu les figurines Blender le 30 novembre. La famille ajoute quatre rôles aux deux figurines validées. Elle garde le même corps, le même éclairage, la même caméra et le même rendu. Session Claude, branche `etude/vit-26b-famille`, à la demande du chef (fiche de mission VIT-26, section VIT-26c).

| Rôle | Trait reconnaissable | Carnation et silhouette |
|---|---|---|
| Enseignant | veste zippée bleu pétrole, carnet, main tendue | brun, de référence |
| Élève | pull mauve, sac à dos | clair doré, de référence |
| Administration | carré lisse, casque d’accueil avec micro, classeur à onglets | olive, buste plus fin, un peu plus petite |
| Parent | manteau long à boutons, écharpe nouée, barbe, téléphone tendu | très foncé, plus large, un peu plus grand |
| Vacataire | queue de cheval, sacoche en bandoulière, gobelet couvert | très clair rosé, fine, la plus petite |
| Direction, pour le comparatif | veste bordeaux à revers et pochette, cheveux gris, lunettes, tablette | brun moyen, taille de référence |

Les tablettes et téléphones montrent seulement des aplats. Aucune figurine ne porte de texte, de logo ou de marque.

**Script.** Le fichier unique est découpé en modules de moins de 300 lignes, sans changer l’ordre de construction :

- `formes.py` regroupe les matières et les volumes ;
- `corps.py` le visage, la coiffure, les mains et la tenue ;
- `accessoires.py` un accessoire par fonction ;
- `roles.py` les six préréglages ;
- `rendre.py` la scène et le rendu ;
- `planche.py` les WebP, les mesures et la planche, avec Pillow, hors de Blender.

Chaque nouveau réglage est une clé facultative, dont la valeur par défaut reproduit l’ancien calcul :

- `masse` et `evasement` règlent la coupe de cheveux ;
- `oreilles` les montre ou les cache ;
- `carrure` élargit le buste et les épaules ;
- `stature` met toute la figurine à l’échelle depuis le sol ;
- `bas` allonge le vêtement en manteau ;
- `manche_droite` règle le bras droit ;
- `devant` choisit la glissière, les poches, les boutons, le manteau ou les revers ;
- `teintes` ajoute les matières des accessoires.

**Contrôle.** L’enseignant et l’élève rendus par le nouveau script sont identiques au pixel près aux images validées (comparaison RGBA après décodage, quatre vues). Les WebP gardent les réglages de VIT-26b (Pillow, qualité 82, méthode 6) et un canal alpha identique.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' -b --factory-startup -t 8 --python-exit-code 1 -P '.\vitrine\outils\personnages\rendre.py' -- '..\boites\ressources\vit-26\blender\famille' --role tous
python '.\vitrine\outils\personnages\planche.py' '..\boites\ressources\vit-26\blender\famille'
```

`--role famille` rend seulement les quatre nouveaux rôles. Les rendus, `mesures.json` et `planche-vit-26c-famille.png` restent hors du dépôt jusqu’au visa. Hors de ce lot, et laissés à Codex : le squelette, les poses, les sources `.blend` et GLB, et l’intégration au site.

## Atelier des six personnages (suite de VIT-26b)

Demande du chef relayée par le coordinateur le 30 novembre après le visa des six personnages. Le carré de l’administration descend jusqu’à la mâchoire, avec son casque. Les dix vues des cinq autres personnages servent de référence pixel pour pixel pour le rendu sans pose.

- Squelette FK de la racine aux pieds, avec bassin, torse, tête, bras, avant-bras et mains. Les manches et les jambes se plient avec les articulations. Les accessoires suivent la tête, le torse ou la main qui les tient.
- Six poses nommées, éditables dans les actions Blender : accueillir, montrer du doigt, tenir une tablette, réfléchir, s’appuyer sur un bord et s’asseoir. Les actions servent de points de départ pour l’animation. L’atelier livre un fichier Blender et un GLB par personnage, ainsi que les instructions de régénération et de rendu.
- Construire une copie de la vitrine dans l’atelier. Deux placements par page sur l’accueil, un module et Comparer, dans le contenu de la page. Capturer les vraies pages à 1 440 et 390 px. Les figurines décoratives gardent un texte de remplacement vide et laissent les commandes et le contenu lisibles.
- Mesurer le poids transféré par variante avec le vérificateur officiel EP-19. Le chef choisira les placements à retenir avant toute modification de la vitrine publiée.
