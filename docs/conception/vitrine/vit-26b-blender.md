# VIT-26b · Figurines modelées dans Blender

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) |
| Branche | `etude/vit-26b-blender`, depuis `a93d8bd5` |
| Rédigé par | Codex, le 30 novembre 2026 |
| Autorisation de l’essai | Demande du chef du 30 novembre consignée dans la fiche de mission VIT-26, section VIT-26b |
| Visa | Six personnages, carré de l’administration et trois placements validés par le chef le 30 novembre. |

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

L’essai initial livrait des images statiques. Le chef a retenu les figurines Blender pour la vitrine et les vidéos promotionnelles le 30 novembre.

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

`--role famille` rend seulement les quatre nouveaux rôles. Les rendus, `mesures.json` et `planche-vit-26c-famille.png` sont conservés dans les ressources de revue. Le lot atelier ci-dessous prend la suite de cet essai.

## Atelier des six personnages (suite de VIT-26b)

Demande du chef relayée par le coordinateur le 30 novembre après le visa des six personnages. Le carré de l’administration descend jusqu’à la mâchoire, avec son casque. Les dix vues des cinq autres personnages servent de référence pixel pour pixel pour le rendu sans pose.

- Squelette FK de la racine aux pieds, avec bassin, torse, tête, bras, avant-bras et mains. Les manches et les jambes se plient avec les articulations. Les accessoires suivent la tête, le torse ou la main qui les tient.
- Six poses nommées, éditables dans les actions Blender : accueillir, montrer du doigt, tenir une tablette, réfléchir, s’appuyer sur un bord et s’asseoir. Les actions servent de points de départ pour l’animation. L’atelier livre un fichier Blender et un GLB par personnage, ainsi que les instructions de régénération et de rendu.
- Construire une copie de la vitrine dans l’atelier. Deux placements par page sur l’accueil, un module et Comparer, dans le contenu de la page. Capturer les vraies pages à 1 440 et 390 px. Les figurines décoratives gardent un texte de remplacement vide et laissent les commandes et le contenu lisibles.
- Mesurer le poids transféré par variante avec le vérificateur officiel EP-19. Le chef choisira les placements à retenir avant toute modification de la vitrine publiée.

### Squelette et fichiers éditables

Chaque personnage dispose de 17 ou 18 os. Les volumes du visage et les accessoires rigidement attachés suivent leur os. Les maillages des manches, des jambes et du vêtement partagent les poids aux articulations. La pose s’édite en cinématique directe dans Blender. Les six actions à deux clés décrivent des poses fixes à partir desquelles une animation peut être construite. Les variantes « montrer » et « tenir une tablette » révèlent un accessoire de geste lorsque le personnage en a besoin.

`rendre.py` produit les portraits de référence ou pilote `atelier.py`, `armature.py` et `poses.py` pour les fichiers éditables et les rendus en pose. Avec `--role tous --sources <atelier> --pose toutes`, il produit les six `.blend`, les six GLB et 36 PNG transparents de trois quarts. L’atelier, voisin du dossier de travail, contient son `LISEZMOI.md` et les commandes de reproduction. Les cinq autres personnages donnent les mêmes dix images de référence RGBA que la version validée. Les deux images de l’administration montrent le carré allongé jusqu’à la mâchoire.

### Essais dans la vitrine construite

Les maquettes ont été construites avec Astro depuis les sources du lot. Les variantes modifient une copie du HTML produit et ajoutent un WebP transparent à chaque page. Les captures françaises montrent le navigateur à 1 440 et 390 px. La planche HTML dans `atelier-personnages/maquettes` donne les détails et les pages entières. Les personnages prennent appui sur des contenus existants, à l’échelle du bloc. Sur téléphone, un espace dégage les commandes. Dans Comparer B, le personnage passe de l’en-tête de colonne au titre de la première carte selon la largeur. Les captures utilisent le réglage de mouvement réduit.

Poids en octets transférés, avec le vérificateur officiel EP-19 et le gzip de niveau 1. Le plafond est de 204 800 octets. Les six variantes passent dans les deux langues.

| Variante | Placement essayé | Français | Anglais |
|---|---|---:|---:|
| Accueil A | Parent appuyé au cadre du planning | 150 179 | 148 089 |
| Accueil B | Élève assis sur le bord du comparatif | 145 814 | 143 731 |
| Emploi du temps A | Enseignant qui montre le planning | 114 638 | 114 149 |
| Emploi du temps B | Vacataire assise sur le bord de l’avis de refus | 109 735 | 109 252 |
| Comparer A | Direction avec tablette dans l’encadré Méthode | 80 502 | 80 099 |
| Comparer B | Administration qui désigne le critère | 80 970 | 80 597 |

### Questions au chef

1. Validez-vous le carré rallongé avec le casque ? Proposition de conserver la longueur jusqu’à la mâchoire montrée dans `retouche-administration.png`.
2. Quels placements retenir ? Proposition d’essayer l’élève en accueil B, la vacataire en Emploi du temps B et la direction en Comparer A. Les variantes A/B restent disponibles pour comparer à taille réelle.
3. Quel mouvement doit entrer dans le futur lot vitrine ? Proposition de choisir après le visa des placements un geste court au défilement, avec les personnages immobiles quand le mouvement réduit est demandé. Les poses Blender restent également disponibles pour les vidéos.

## Intégration retenue

Le 30 novembre, le chef a validé le carré de l’administration allongé jusqu’à la mâchoire et les variantes Accueil B, Emploi du temps A et Comparer B. La mission d’intégration part de `e200b36a`, sur `feat/vit-26-personnages-site`.

| Page | Placement validé, en français et en anglais |
|---|---|
| Accueil B | L’élève s’assoit sur le bord supérieur droit de la carte du comparatif. Sous 48 rem, le bord laisse de la place au-dessus des onglets. |
| Emploi du temps A | Dans la section Calcul, l’enseignant pointe l’alerte « Séance non placée » au pied de l’illustration du planning. |
| Comparer B | L’administration se tient à gauche de la colonne Planner, dans l’en-tête du critère. Sous 64 rem, elle rejoint le titre de la première carte. |

Les trois poses de l’atelier sont recadrées en WebP transparents. Les images décoratives portent un texte de remplacement vide et des dimensions explicites. Les réserves de mise en page reprennent les maquettes et s’appliquent dès le rendu statique. Le comparatif reste disponible sans JavaScript.

Le premier geste est une légère inclinaison de la pose fixe pendant 440 ms. Il se joue une seule fois, quand un quart du personnage entre à l’écran, puis la pose validée reste immobile. Le CSS et l’observation respectent `prefers-reduced-motion`. Le passage de la carte mobile au tableau de Comparer ne relance pas le geste. Aucune dépendance ni autre image à charger pour l’animation.

Les contrôles portent sur les deux langues, les rendus statiques, le déclenchement unique, la pose immobile en mouvement réduit, axe-core à 390 et 1 440 px, le seuil EP-19 et la neutralité. Les captures avant et après sont déposées avec le rapport.

## Geste articulé et expressions

Le chef a validé le 30 novembre à 15 h 30 le mouvement du bras sur les trois placements, puis à 15 h 35 les expressions des six figurines. La consigne de reprise autorise la mise en œuvre sur `feat/vit-26-personnages-site` à partir de `67c4b2be`.

L’enseignant lève le bras vers l’alerte et l’administration vers la colonne Planner. L’élève reste assis et ouvre un petit geste de la main vers le comparatif. Blender interpole les articulations de repos et celles de la pose finale. Les désignations reprennent « montrer » et le mouvement de l’élève s’appuie sur « accueillir ». Le sourire s’ouvre et les sourcils se lèvent au cours du geste.

L’atelier offre cinq expressions réglables sur les six personnages. Il conserve le sourire calme et ajoute le grand sourire, les sourcils levés, le clin d’œil et l’expression concentrée appliquée à « réfléchir ». Les fichiers Blender et GLB exposent les formes du visage pour les vidéos. Une planche présente les cinq expressions de chaque personnage.

La vitrine garde une image fixe de la pose finale à deux pixels par pixel CSS à la taille maximale d’affichage. Quand un quart de la figurine est visible, un navigateur qui autorise le mouvement charge la planche WebP et joue le geste une fois en 0,64 s avec des pas CSS. La pose finale reste visible après le geste, en mouvement réduit et sans JavaScript. Le passage entre les deux dispositions de Comparer conserve le déclenchement unique.

La recette vérifie le déclenchement, l’arrivée sur la pose finale, le mouvement réduit et les placements. Le calcul EP-19 additionne les octets transférés de la page et de sa planche chargée au défilement, pour les trois pages dans les deux langues. Les contrôles incluent dix parcours successifs, les tests de rendu, axe-core, la neutralité et des captures avant et après.

## Poids d’Emploi du temps avec VIT-25

Le coordinateur a validé ce correctif le 30 novembre. La recette combinée au commit `8e1a0f77` compte 227 943 octets en français et 226 135 en anglais, planche comprise. Les deux pages doivent passer sous 200 000 octets pour garder une marge sous EP-19.

Essayer d’abord l’encodage de la planche de l’enseignant, puis ajuster si nécessaire l’encodage des affiches et des captures du guide. Reprendre les sources et reporter les réglages retenus dans les scripts de génération. Conserver les images du geste, les placements, les expressions, les vidéos et le calcul EP-19. Si les encodages ne permettent pas d’atteindre la cible avec un rendu satisfaisant, soumettre les essais au coordinateur.

Comparer les images affichées à 390 et 1 440 px, mesurer les trois pages avec leurs planches en FR et EN et lancer la construction, les tests unitaires et de rendu, le parcours des personnages, le vérificateur EP-19 et la neutralité.

Le coordinateur a autorisé à 16 h 36 la régénération du manifeste VIT-25 par son script, car le contrôle hache les scripts d’encodage. Comparer les SHA-256 des MP4 et vérifier que le même test d’intégrité échoue avec l’ancien manifeste, puis passe avec le nouveau.
