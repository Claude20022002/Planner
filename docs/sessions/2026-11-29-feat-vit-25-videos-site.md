# Session du 29 novembre 2026 · VIT-25 · Emploi du temps

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, sur demande du chef |
| Branche | `feat/vit-25-videos-site` |
| Dossier de travail | `..\travaux-planner\vit-25-videos-site` |
| Commit de livraison | `05eaa2d2` |
| Dernier commit | Cette fiche |

## Fait

- `c7940068` intègre #295 et #298 depuis `origin/main`. `a9434231` branche le lecteur sur les icônes vivantes Lecture et Pause et précise quand le MP4 se charge.
- Le chef valide les scènes, le guide, la FAQ et les textes FR/EN du § 4.7.1 du [plan VIT-25](../conception/vitrine/vit-25-videos-site.md). `392c52f9` consigne le visa. `06676d58` consigne le feu vert d’intégration et la consigne de garder la vue mensuelle.
- `ba74c377` et `b815358c` livrent les [commandes de reproduction](../../vitrine/scripts/captures/README.md), l’API fictive Playwright, les sources Remotion et l’encodage WebP. Le vrai frontend est compilé avec Vite et les réponses de démonstration restent dans Chrome.
- `05eaa2d2` intègre quatre nouveaux gestes en FR et EN, six étapes numérotées avec images fixes et trois questions. L’étape 6 montre le bouton « Imprimer / PDF » dans la vue du mois. Les sources PNG, les positions de cadrage, les médias et l’empreinte des libellés sont commités. La planche locale conserve les sources sur `..\travaux-planner\captures-vit-25\lot-emploi-du-temps\index.html`.

## Vérifié

- Build Astro, 43 pages. Unitaires, 175 réussis et un ignoré. Rendus, 81 réussis. Parcours des boucles, 8 réussis avec le Chrome installé.
- Recette de la page FR et EN à 390, 768 et 1 440 px. Accès au guide, FAQ au clavier, lecture de la seule boucle choisie, images à l’impression, largeur du document et images chargées. Axe-core sans violation sur la page enrichie à 390 et 1 440 px, dans les deux langues, menus fermés et ouverts.
- Neutralité réussie. EP-19, 179 977 octets transférés en FR (175,8 Kio) et 178 098 en EN (173,9 Kio). Boucles de 30 332 à 68 103 octets, images d’attente de 11 014 à 15 596, captures du guide de 8 256 à 10 000. Détail des poids dans la boîte.
- La CI GitHub suit le push du chef. Les tests de la démonstration valident le frontend et ses gestes sur une API fictive en mémoire.

## État laissé

Lot Emploi du temps intégré et prêt pour relecture et PR. VIT-26 est la prochaine mission de l’éditeur.

## Commandes pour le chef

```powershell
git -C '..\travaux-planner\vit-25-videos-site' push -u origin feat/vit-25-videos-site
gh pr list --head feat/vit-25-videos-site
```

Si aucune PR n’existe, la créer depuis le dépôt Planner avec `gh pr create --base main --head feat/vit-25-videos-site --title "VIT-25 - Presentation Emploi du temps" --fill`.

## Prompt de reprise

```text
Reprends VIT-26 dans une nouvelle session. Lis AGENTS.md, la boîte Codex et la mission
docs/plan/missions/vit-26-personnages.md. Si elle n’est pas sur main, lis-la avec
git show doc/coordination-2026-11-29-suite:docs/plan/missions/vit-26-personnages.md.
Le lot VIT-25 Emploi du temps est livré localement. VIT-26 démarre depuis origin/main,
sur feat/vit-26-personnages dans ..\travaux-planner\vit-26-personnages.
Prépare uniquement le plan et la planche au chef avec les trois rôles, deux styles,
une animation, la maquette du comparatif et les poids. Attends la validation avant le code.
Une fiche de session, rapport dans sortie/, jamais de push.
```
