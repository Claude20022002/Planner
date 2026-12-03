# Session du 2026-11-30 · VIT-26 · `feat/vit-26-personnages-site`

| | |
|---|---|
| Fait par | Codex |
| Module | VIT |
| Dossier de travail | `..\travaux-planner\vit-26-personnages-site` |
| Clone de livraison | `..\travaux-planner\vit-26-personnages-site-livraison` |
| Base du bundle | `67c4b2be` |
| Dernier commit | le commit qui contient cette fiche |

## Objectif et plan

Mettre en œuvre les décisions du chef du 30 novembre sur le geste des trois figurines et les expressions du visage. Le coordinateur a donné le départ sur `67c4b2be` par les messages `vit-26-geste-bras` et `vit-26-geste-go`. [Conception validée](../conception/vitrine/vit-26b-blender.md#geste-articulé-et-expressions)

## Fait

- `16cb6e08` consigne le plan validé avant le code.
- `35bd2eb5` rend les gestes de Blender et ajoute les planches WebP. L’enseignant lève le bras vers l’alerte, l’administration vers la colonne Planner, et l’élève reste assis en présentant le comparatif de la main. Le sourire s’ouvre et les sourcils se lèvent pendant le geste.
- Le navigateur conserve une image de la pose finale, charge la planche après cette image à l’entrée à l’écran et joue les huit images en 640 ms. Le mouvement réduit et le rendu sans JavaScript affichent directement la pose finale.
- Les six fichiers Blender et six GLB avec les formes du visage sont dans `..\atelier-personnages\expressions\`. La planche `..\atelier-personnages\planche-expressions.png` montre le sourire calme, le grand sourire, les sourcils levés, le clin d’œil et l’expression concentrée. Le clip « Réfléchir » inclut la concentration.

## Vérifié

- Astro produit 43 pages. Les 172 tests unitaires et les 84 tests de rendu passent. Le test facultatif StudyLib est ignoré. La neutralité passe.
- Dix exécutions successives du parcours donnent 14 réussites chacune, soit 140 réussites. Elles vérifient l’unique lecture, le raccord visuel avec la dernière image et l’absence de chargement de planche sous mouvement réduit.
- Les 77 tests axe-core passent aux deux largeurs, menus fermés puis ouverts. Le navigateur local de recette est Chrome, lancé par Playwright avec le préchargement de la session précédente.
- Les six GLB s’importent dans Blender. Leurs quatre cibles de morphing correspondent aux réglages du visage à partir du sourire calme. Les six actions d’origine sont présentes.
- Les captures avant et après couvrent les trois implantations à 390 et 1 440 px. Les captures, les journaux et le détail par variante sont dans `..\boites\ressources\vit-26\geste-bras\`.

| Page | Planche WebP | Total FR avec planche | Total EN avec planche |
|---|---:|---:|---:|
| Accueil | 35 356 o | 182 574 o | 180 463 o |
| Emploi du temps | 38 758 o | 150 039 o | 149 520 o |
| Comparer | 22 566 o | 97 441 o | 96 959 o |

Le vérificateur statique EP-19 mesure un maximum de 188 634 octets sur la vitrine entière. Les totaux des trois pages incluent leur planche différée et restent sous 204 800 octets.

## Questions

Aucune.

## État laissé

VIT-26 est livré localement et attend la relecture du coordinateur. Le Git du dossier partagé refuse la création d’`index.lock`. Le clone de livraison porte les commits locaux et le bundle permet l’import depuis `67c4b2be`.

## Commandes pour le chef de projet

Depuis `..\travaux-planner\vit-26-personnages-site`, sur la branche `feat/vit-26-personnages-site`.

```powershell
$bundle = '..\boites\ressources\vit-26\geste-bras\vit-26-geste-bras.bundle'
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
docs/plan/suivi.md, cette fiche et docs/conception/vitrine/vit-26b-blender.md.
Le vrai geste et les expressions sont livrés dans le bundle depuis 67c4b2be.
Relis les captures et les journaux dans boites/ressources/vit-26/geste-bras.
Pour l’atelier, relis atelier-personnages/LISEZMOI.md et planche-expressions.png.
Le coordinateur relit et reporte l’état dans suivi.md. Le chef importe la
livraison et publie la branche. L’agent commite en local uniquement.
```
