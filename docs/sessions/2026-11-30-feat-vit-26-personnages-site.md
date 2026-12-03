# Session du 2026-11-30 · VIT-26 · `feat/vit-26-personnages-site`

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, intégration demandée par le chef |
| Dossier de travail | `..\travaux-planner\vit-26-personnages-site` |
| Dernier commit de travail | `8204ebc5`, suivi de cette fiche |

## Objectif et plan

Intégrer en français et en anglais les variantes Accueil B, Emploi du temps A et Comparer B, validées le 30 novembre avec le carré de l’administration allongé. [Conception validée et placements](../conception/vitrine/vit-26b-blender.md#intégration-retenue)

## Fait

- `0de67d50` consigne les placements et le geste approuvés avant l’implémentation.
- `8204ebc5` intègre les figurines, le geste de 440 ms et les contrôles de rendu et de mouvement réduit. Sur grand écran, la pose de l’administration est retournée horizontalement pour orienter sa main vers la colonne Planner. Sur téléphone, elle conserve sa pose à la droite du titre de la première carte.
- Les trois PNG de pose de l’atelier Blender sont recadrés au seuil alpha de 18 avec 3 px de marge, comme dans la maquette. Pillow les redimensionne en Lanczos à deux fois la hauteur d’affichage maximale environ et les encode en WebP avec qualité 80 et méthode 6.

| Image | Dimensions | Octets |
|---|---:|---:|
| Élève assis | 112 × 244 px | 7 526 |
| Enseignant qui montre | 123 × 296 px | 7 916 |
| Administration qui montre | 78 × 192 px | 4 858 |

## Vérifié

- Astro construit 43 pages. 172 tests unitaires réussis, 1 test StudyLib facultatif ignoré et 84 tests de rendu réussis. Le contrôle de neutralité passe.
- 38 tests de parcours réussis sous Chrome via Playwright, dont 12 cas pour les personnages. Les tests vérifient le chargement des trois poses, le geste unique après sortie et retour à l’écran, l’absence de relance à la bascule tableau/cartes et l’immobilité avec mouvement réduit.
- Axe-core ne relève aucune violation sur les trois pages en FR et EN à 390 et 1 440 px, menus fermés puis ouverts, soit 24 analyses sur la version finale.
- Douze captures françaises avant et après à 390 et 1 440 px, dans `..\boites\ressources\vit-26\integration-site\captures`. Les douze combinaisons des trois pages, deux langues et deux largeurs ont une figurine visible, sans débordement ni recouvrement des commandes.

Mesures EP-19 en octets transférés, gzip niveau 1, avec un plafond de 204 800 octets. Le contrôle global passe. La page la plus lourde du site est la Bibliothèque des jeux FR à 188 634 octets.

| Page | FR avant | FR après | EN avant | EN après |
|---|---:|---:|---:|---:|
| Accueil | 137 840 | 146 503 | 135 737 | 144 385 |
| Emploi du temps | 101 909 | 110 497 | 101 455 | 110 009 |
| Comparer | 68 590 | 74 368 | 68 050 | 73 874 |

## Questions

Les placements, le carré et le principe du geste ont été tranchés par le chef le 30 novembre. Aucune question en suspens.

## État laissé

VIT-26 est prêt pour relecture et import. Le Git partagé refuse la création de `index.lock` dans le bac à sable. Les commits sont sur `feat/vit-26-personnages-site` dans le clone local `..\vit-26-personnages-site-livraison`. Le bundle de référence part de `e200b36a` et reste dans les ressources de la boîte.

## Commandes pour le chef de projet

Depuis `..\travaux-planner\vit-26-personnages-site`, sur `feat/vit-26-personnages-site`.

```powershell
$bundle = '..\boites\ressources\vit-26\integration-site\vit-26-personnages-site.bundle'
git bundle verify $bundle
git fetch $bundle refs/heads/feat/vit-26-personnages-site
git merge --ff-only FETCH_HEAD
git push -u origin feat/vit-26-personnages-site
gh pr create --base main --head feat/vit-26-personnages-site --title 'VIT-26 : personnages Blender sur la vitrine' --fill
```

## Prompt de reprise

```text
Tu reprends VIT-26 sur feat/vit-26-personnages-site dans
..\travaux-planner\vit-26-personnages-site. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/vitrine/vit-26b-blender.md et cette fiche.
Le bundle vit-26-personnages-site.bundle part de e200b36a, dans
..\boites\ressources\vit-26\integration-site avec les captures et les mesures.
L’accueil, Emploi du temps et Comparer ont chacun leur figurine en FR et EN.
Le geste de 440 ms se joue une fois par page et respecte le mouvement réduit.
Reste à relire le bundle, puis le chef importe, pousse et ouvre la PR.
Le coordinateur tient suivi.md. Commite uniquement en local. Jamais de push ni de gh par l’agent.
```
