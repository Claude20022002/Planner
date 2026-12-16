# Session du 16 décembre 2026 · Vidéo du parcours étudiant

| | |
|---|---|
| Fait par | Codex |
| Mission | `video-parcours-application` |
| Branche | `mkt/vid-parcours-application` |
| Dossier de travail | `..\travaux-planner\vid-parcours-application` |
| Dernier commit | `094a38c0` (base `origin/main`) |

## Objectif de la session

Montrer dans une vidéo le parcours étudiant sur l’application, avec les notifications et les pastilles réellement visibles dans la démo fictive. La durée maximale est de 90 secondes.

## Plan proposé, à valider

- Réutiliser Remotion, `src/theme.ts` pour la cadence à 30 i/s et `src/accueil/charte.ts` pour les couleurs et Inter.
- Ajouter deux compositions partageant un gabarit, `ParcoursApplication` en 1920 × 1080 et `ParcoursApplicationVertical` en 1080 × 1920.
- Lire les 12 étapes de `src/parcours/parcours.json`. Encadrer leurs 81 secondes par 3 secondes d’ouverture et 4 secondes de fin, soit 88 secondes au total.
- Utiliser le cadre de téléphone et le titre comme remplacement de chaque prise absente. Inscrire les transitions de 10 à 15 images dans la durée des étapes.
- Animer les titres et mettre en évidence les détails des prises avec les valeurs de zoom et de toucher établies par le coordinateur après capture. Prévoir un montage muet.
- Ajouter `render:parcours` et le contrôle de la limite de 90 secondes. Protéger les prises locales avec l’entrée `public/parcours/` dans `.gitignore`.
- Vérifier les types, une image de chaque étape, les deux formes du cadre et le rejet d’une durée supérieure à 90 secondes. Faire relire le MP4 final avec les prises de démo par le coordinateur.

## Fait

- Le [découpage proposé](../presentation/video/PARCOURS.md) donne 12 prises, deux cartons et les points à montrer. La convention d’édition de `parcours.json` y figure.
- La demande de visa et le résultat du contrôle TypeScript ont été déposés dans la boîte de sortie du coordinateur.
- Le bac à sable a refusé la création de `index.lock` dans le dépôt Git principal. La demande d’autorisation du `git add` a été rejetée avec `approval request failed`. Les deux documents restent dans le dossier de travail.

## Vérifié

- `node node_modules/typescript/bin/tsc --noEmit` a signalé 8 erreurs `TS2307` dans les scènes et éléments d’Accueil de la base existante, toutes sur `lucide-react`. La jonction pointe sur le `node_modules` du projet vidéo dans le dépôt principal, où le paquet est absent.
- Le contrôle du découpage confirme 14 plans continus. Les 81 s de prises et les 7 s de cartons totalisent 88 s, soit 2 640 images. Le montage et les images Remotion restent à produire après le visa.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Le chef autorise-t-il cette démo ponctuelle au sein du bloc mobile ? | La rattacher au bloc D ouvert | En attente du chef |
| 2 | Le plan est-il validé ? | 12 prises, 2 cartons, 88 s, deux formats, montage muet | En attente du chef ou du coordinateur par délégation applicable |
| 3 | Comment rétablir le contrôle TypeScript sur ce poste ? | Le coordinateur fournit une jonction complète, avec `lucide-react` 1.67.0 | En attente du coordinateur |

## État laissé

Vidéo de démonstration → découpage prêt à relire, implémentation en attente du visa. La base du montage est celle d’`origin/main`. Le coordinateur est chargé des 12 prises portrait et du rendu final.

## Reste à faire, dans l’ordre

1. Obtenir le visa du plan et remettre le contrôle Git local en état. Consigner et commiter le plan validé seul avant de coder.
2. Produire les compositions, le manifeste initial et le script. Rétablir le contrôle TypeScript et vérifier les 12 images de contrôle.
3. Recaler le montage sur les prises, rendre le MP4 et vérifier la durée, la lisibilité des détails et les données de démonstration à l’image.

## Pour le chef de projet

Une fois le montage livré et la branche prête, depuis la racine du dépôt principal :

```powershell
git -C '..\travaux-planner\vid-parcours-application' push -u origin mkt/vid-parcours-application
```

La PR se crée ensuite sur GitHub avec `main` comme base et `mkt/vid-parcours-application` comme branche source.

## Prompt de reprise

```text
Tu reprends video-parcours-application sur mkt/vid-parcours-application dans
..\travaux-planner\vid-parcours-application. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche et docs/presentation/video/PARCOURS.md.
Relève la boîte Codex et cherche le visa du plan demandé au coordinateur.
La base est 094a38c0. Le découpage propose 88 s. Le contrôle TypeScript de la base
échoue sur lucide-react absent de la jonction. Git add a été refusé par le bac à sable.
Après visa, consigne et commite le plan, puis réalise les compositions, le manifeste
et le script dans le périmètre de la mission. Le coordinateur fournit les prises de démo.
Vérifie tsc, les images de contrôle et le plafond de 90 s. Mets à jour la fiche puis
dépose le rapport dans boites\codex\sortie. Jamais de git push ni de gh.
```
