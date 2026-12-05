# Session du 2026-11-30 · VIT-26b · `etude/vit-26b-blender`

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, étude à la demande du chef |
| Dossier de travail | `..\travaux-planner\vit-26b-blender`, commits dans le clone local `..\atelier-personnages\depot` |
| Dernier commit de travail | `cad0d2a6`, suivi de cette fiche |

## Objectif et plan

À partir de la famille validée à `5173f5c4`, allonger le carré de l’administration, livrer les sources articulées des six rôles et proposer deux placements par page sur l’accueil, Emploi du temps et Comparer. Le chef a demandé les maquettes en situation avant le visa de mise en œuvre. [Plan et mesures par page](../conception/vitrine/vit-26b-blender.md)

## Livré

- `a8bf25dc` inscrit l’atelier, la bibliothèque de poses et les maquettes au plan.
- `56780d62` livre la retouche, les générateurs d’armatures FK et les exports.
- `cad0d2a6` inscrit les mesures, les questions et l’état de VIT-26 au plan et dans le module.
- `..\atelier-personnages\` contient six fichiers `.blend`, six GLB, 36 rendus en pose, la revue du carré et le `LISEZMOI.md`. Chaque rôle dispose de six actions de pose à éditer.
- `maquettes\planche-integration.html` présente six placements en français et ouvre les pages entières à 1 440 et 390 px. Les copies A/B sont disponibles dans l’atelier.
- `vit-26b-atelier.bundle` reprend les commits du lot depuis `5173f5c4`, fiche comprise.

## Vérifié

- Blender 5.2.3 LTS a rouvert les six sources. Les 36 actions déplacent le personnage et les poids des maillages sont normalisés. Les six GLB ont été réimportés dans Blender, avec une armature et six clips chacun. Les 36 rendus de pose sont en RGBA transparent à 512 × 512 px.
- Dix portraits de référence sont identiques pixel par pixel au lot validé. Les deux images de l’administration montrent le changement demandé.
- Astro a construit 43 pages. La vitrine a 172 tests unitaires verts, zéro échec et un test StudyLib facultatif ignoré. Le contrôle de neutralité passe.
- Chromium a vérifié les six maquettes françaises à 1 440 et 390 px. Les contrôles couvrent l’image décorative, les débordements horizontaux et le dégagement des commandes. Les onglets du comparatif de l’accueil restent utilisables. Les captures ont été prises avec le mouvement réduit.
- Les douze mesures EP-19 des variantes FR et EN passent. La plus lourde est Accueil A en français à 150 179 octets, pour un plafond de 204 800 octets.

## État et questions

L’atelier et les maquettes de VIT-26b sont prêts pour revue. Le chef doit viser les placements et peut confirmer la retouche sur la planche du carré. La proposition est de retenir Accueil B, Emploi du temps B et Comparer A, puis de choisir le geste à animer dans le lot vitrine. Les actions livrées sont des poses fixes à deux clés.

Le bac à sable a refusé la création de `index.lock` dans le Git partagé. Les commits ont été créés dans le clone local de l’atelier. Le coordinateur peut relire le bundle et transmettre la planche au chef avant de reporter l’état dans le suivi.

## Commandes du chef de projet

Depuis le dossier de travail `vit-26b-blender`, avec les artefacts de l’atelier à côté.

```powershell
git bundle verify '..\atelier-personnages\vit-26b-atelier.bundle'
git fetch '..\atelier-personnages\vit-26b-atelier.bundle' etude/vit-26b-blender
git merge --ff-only FETCH_HEAD
```

Si le chef décide d’ouvrir une PR d’étude après la revue.

```powershell
git push -u origin etude/vit-26b-blender
gh pr create --base main --head etude/vit-26b-blender --title 'VIT-26b : atelier Blender et placements de la vitrine' --fill
```

## Prompt de reprise

```text
Tu reprends VIT-26b sur etude/vit-26b-blender, dans ..\travaux-planner\vit-26b-blender.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/vitrine/vit-26b-blender.md et cette fiche.
Le bundle ..\atelier-personnages\vit-26b-atelier.bundle part de 5173f5c4.
Les six personnages validés sont articulés. Le carré de l’administration a été rallongé.
Ouvre ..\atelier-personnages\LISEZMOI.md et maquettes\planche-integration.html.
Demande le choix des placements au chef et le visa du futur lot vitrine avant toute
édition de vitrine/src ou vitrine/public. Les douze mesures EP-19 sont dans le plan.
Le coordinateur tient suivi.md. Travaille et commite en local. Jamais de push ni de gh.
```
