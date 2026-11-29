# Session du 29 novembre 2026 · VIT-25

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, sur demande du chef |
| Branche | `feat/vit-25-videos-site` |
| Dossier de travail | `..\travaux-planner\vit-25-videos-site` |
| Dernier commit | Cette fiche |

## Fait

- `abaf508c` consigne les seize propositions validées par le chef. `c7940068` intègre `origin/main` avec #295 et #298. `a9434231` utilise les icônes vivantes du lecteur et précise quand le MP4 se charge.
- `fbce2aef` propose de montrer le résumé de génération, le point à corriger et le détail de l’enseignement incomplet. Le chef valide ce choix, les scènes et les textes FR/EN. Visa consigné en `392c52f9` au § 4.7.1 du [plan VIT-25](../conception/vitrine/vit-25-videos-site.md).
- `ba74c377` livre les [commandes de reproduction](../../vitrine/scripts/captures/README.md), le scénario Playwright, les données fictives et les sources Remotion. Le frontend est celui du dépôt compilé avec Vite. Playwright simule les réponses de l’API en mémoire, bloque les autres origines et ferme les WebSockets. La génération et la publication sont des états de démonstration.
- `b815358c` extrait les images d’attente des MP4 avec le FFmpeg de Remotion et les encode en WebP avec Pillow. Le guide dispose de deux images supplémentaires par langue.
- Planche locale pour visa dans `..\travaux-planner\captures-vit-25\lot-emploi-du-temps\index.html`. Elle donne accès aux huit vidéos, aux quatre captures du guide et aux PNG d’origine.

## Vérifié

- Build Vite du frontend, réussi. Parcours Playwright, seize prises avec positions par langue. TypeScript vérifié sur la composition. Chrome lit les huit MP4 de 6 à 7 secondes. Les liens locaux de la planche existent et la planche tient à 390 px sans défilement horizontal.
- MP4 de 30 332 à 68 103 octets, images d’attente de 11 014 à 15 596 octets, captures du guide de 5 998 à 10 000 octets. Le détail des fichiers est dans le rapport et dans `poids.json` à côté de la planche.
- Sur la vitrine avant intégration, build Astro de 43 pages, 171 tests unitaires réussis et un ignoré, test de rendu réussi, six scénarios Chrome réussis. Neutralité et EP-19 sous le seuil. La page Emploi du temps transfère 102 610 octets en FR et 102 151 en EN.
- Après intégration, mesurer le poids complet de la nouvelle page et lancer la recette et axe-core sur la page enrichie. Le moteur Docker du poste était inaccessible depuis cette session. Les commandes de capture utilisent donc le frontend compilé et l’API fictive, comme le premier lot de #298.

## Décision attendue

| N° | Question | Proposition |
|---|---|---|
| 1 | Le chef vise-t-il les captures et les rendus du lot ? | Valider les quatre scènes en FR et EN, les images du guide et le jeu fictif de la planche pour passer à l’intégration. |

## Reste à faire

1. Obtenir le visa des captures et des rendus.
2. Intégrer les scènes, le guide et la FAQ avec les textes approuvés. Ajouter l’empreinte des sources et des libellés. Mesurer le poids complet de la page et vérifier les parcours et axe-core.
3. Remettre le rapport du lot. Commencer ensuite le plan et la planche de VIT-26.

## Commandes pour le chef après livraison du lot

```powershell
git -C '..\travaux-planner\vit-25-videos-site' push -u origin feat/vit-25-videos-site
gh pr list --head feat/vit-25-videos-site
```

Si aucune PR n’existe, ouvrir la PR du lot à partir de cette branche.

## Prompt de reprise

```text
Reprends VIT-25, lot Emploi du temps, sur feat/vit-25-videos-site.
Lis AGENTS.md, la boîte Codex, le § 4.7.1 du plan et cette fiche.
Les textes et scènes sont visés. Les MP4 et les images attendent le visa sur la planche locale
..\travaux-planner\captures-vit-25\lot-emploi-du-temps\index.html.
Après ce visa, intègre les médias, le guide, la FAQ et les textes déjà approuvés.
Utilise l’outillage commité, calcule l’empreinte, vérifie les tests, l’accessibilité et EP-19.
Tiens cette fiche à jour, dépose le rapport dans sortie/ et ne pousse pas.
VIT-26 suit ce lot. Quiz et Jeux attendent QJE-17c.
```
