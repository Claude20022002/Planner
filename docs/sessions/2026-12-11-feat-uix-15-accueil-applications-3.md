# Session du 2026-12-11 · UIX-15 · fond illustré

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Commit vérifié | `486c15d3` |

## Objectif et plan

Intégrer une illustration originale et légère au fond de l’accueil web après connexion. Le chef a validé l’aperçu et l’[avenant de conception](../conception/interface/uix-15-fond-illustre.md) le 11 décembre. La [première recette](2026-12-11-feat-uix-15-accueil-applications-2.md) établit les paliers de grille et la comparaison avec `4edd3fd0`.

## Fait

- `a8f56ad2` consigne l’avenant validé.
- `486c15d3` place le décor sous le contenu, à la fin du sens de lecture, sur la seule route `/applications`. Le thème module son opacité. Le WebP de 640 × 427 px pèse 8 228 octets, sous le budget de 15 Kio. Le navigateur le charge avec une priorité basse et le décode de manière asynchrone.
- Les parcours contrôlent le chargement du décor, sa présence sous la grille à 320 px, le zoom à 200 % et sa disparition lors de la navigation.

## Vérifié

| Contrôle | Résultat |
|---|---|
| Build de production | Réussi. Le WebP est émis comme fichier séparé, 8 228 octets. |
| Lint et charte | 0 erreur, 16 avertissements existants. Charte vérifiée. |
| Playwright Chromium | 9 parcours passent avec le build de production et une base MySQL jetable. Le parcours de catalogue vide passe en développement, où son interception du module source s’applique. |
| Accessibilité | 0 violation axe-core WCAG A/AA sur l’écran, barre comprise, en clair et en sombre. |
| Tests unitaires | 312/313. Seul le test préexistant du sélecteur d’arabe échoue. Le lanceur relu à `20b0f22f` et le diff de #492 réunis dans une copie jetable obtenaient 313/313. |

## Captures fictives

- [Bureau, administration, français, clair](captures/uix-15/fond-illustre-bureau.png), 1440 × 900.
- [Téléphone, enseignement, anglais, sombre](captures/uix-15/fond-illustre-telephone.png), fenêtre de 390 × 844, page entière.

## Mesures

Même protocole que la première recette. Builds servis en local avec gzip, API fictive, administration en français, 1440 × 900 et mouvement réduit. Trois contextes Chrome neufs par profil et par build, médianes pour les durées. `transferSize` comprend les octets transférés jusqu’au clic.

| Mesure | Sans illustration `20b0f22f` | Avec illustration `486c15d3` |
|---|---:|---:|
| Chargement à froid de `/applications` | 537 834 octets | 546 591 octets |
| Ressource WebP seule, transférée | 0 octet | 8 528 octets |
| Fichier JavaScript différé de la route | 5 755 octets | 5 755 octets |
| Tuile « Personnes » utilisable, réseau local | 978 ms | 991 ms |
| Tuile « Personnes » utilisable, Slow 3G | 12 542 ms | 12 529 ms |
| De la tuile à la gestion des comptes, réseau local | 468 ms · 1 clic | 452 ms · 1 clic |
| De la tuile à la gestion des comptes, Slow 3G | 1 984 ms · 1 clic | 1 986 ms · 1 clic |

Le chargement complet augmente de 8 757 octets avec le décor. Il reste inférieur de 25 222 octets (4,4 %) à la base `4edd3fd0` et supérieur de 341 791 octets (333,8 Ko) au repère de 200 Ko. Le seuil vérifié par la CI de VIT-19 concerne la vitrine. En Slow 3G, l’attente reste supérieure à 10 s. Le point 11 de la grille RI reste partiel.

## État laissé

- Le fond illustré et les preuves sont prêts localement. La CI distante accessible sur [#495](https://github.com/Claude20022002/Planner/pull/495) concerne encore `20b0f22f`.
- La [PR #492](https://github.com/Claude20022002/Planner/pull/492) a sa propre CI verte. Quand elle est intégrée, vérifier la suite unitaire dans la CI de #495.
- Refaire le contrôle et la mesure à froid avec les sept logos VIT-09e lors de leur livraison. Valider le cadrage, la visibilité en clair et en sombre et le cumul des ombres.

## Commandes pour le chef de projet

Depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr edit 495 --repo Claude20022002/Planner --body-file "..\travaux-planner\uix-15-relecture\docs\sessions\2026-12-11-doc-uix-15-relecture-pr-495.md"
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends UIX-15 sur feat/uix-15-accueil-applications dans
..\travaux-planner\uix-15-accueil-applications. Lis l’avenant
docs/conception/interface/uix-15-fond-illustre.md et les fiches de recette.
Vérifie la publication de 486c15d3 et de la description de #495, puis les checks
sur la nouvelle tête. Suis #492, les nouveaux logos VIT-09e en clair et sombre
et le transfert à froid de /applications avec l’illustration. Le chef publie.
```

## Illustration

Le motif a été généré avec l’outil d’image intégré, puis encodé en WebP avec Sharp. Instruction de génération utilisée.

```text
Use case: stylized-concept.
Generate one original decorative background illustration for the authenticated school application launcher in Planner. This is an asset placed in the empty bottom corner of the screen, not a screenshot or an application design. Subject: a compact origami-like sculpture of three interleaved folded sheets, one shaped by a rhythm of large and small rounded modules, loosely evoking a timetable and the work of organizing a school day. One considered silhouette, restrained and distinctive. Editorial paper-cut illustration with large, clean shapes, little detail, a few slightly lifted folds and very soft localized shadows. Mostly muted desaturated powder blue, pale periwinkle and a very restrained slate-blue accent. Middle-value colors that can appear as a delicate decorative image at reduced opacity on both white and deep navy backgrounds. Low saturation, clean edges, quiet and uncluttered, suitable for optimizing to a very small WebP. Landscape 3:2, subject mostly in the lower right, generous transparent space to the upper left, leave a transparent margin all around, no crop on the subject. Genuine transparent background outside the sculpture. No text, numbers, marks, logos, buttons, device, people, symbols, sparkles, or frames.
```
