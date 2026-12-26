# Session du 21 décembre 2026 · MOT-14 / CX-33

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Branche | `etude/mot-14-cas-reel` |
| Dossier de travail | `..\travaux-planner\mot-14-cas-reel` |
| Révision du banc mesuré | `995e832f` |

## Objectif et plan

Comparer les résultats de l’avenant 3 et terminer les deux rapports de la [conception MOT-14](../conception/moteur-planification/mot-14-cas-reel.md). La mission figure dans `docs/plan/missions/cx-33-cas-reel-avenant-3.md` sur `origin/doc/coordination-2026-12-14-soir`.

## Fait et vérifié

- 108 passages et 126 comparaisons par variante. Les 540 passages concordent avec les clés, empreintes et paramètres attendus. 90 comparaisons de référence recalculées avec le comparateur et 10 synthèses reproduites à l’identique. Cinq codes de sortie 0.
- 270 résultats noyau résolus sur 270, et 258 Timefold sur 270. Les 12 résultats invalides portent chacun une faute `h10_unavailable`. Il y en a 3 dans `reference-14` et 9 dans `trous-doubles-14`. Aucun relais.
- Chaque variante est comparée à `reference-14`. Les indicateurs de qualité Timefold utilisent les semaines et répétitions valides des deux côtés, soit 17 semaines par répétition pour trois variantes et 14 pour `trous-doubles-14`.
- Les deux rapports hors dépôt ont été actualisés. La version de relecture pour l’école comprend deux parties avec un saut de page. Le banc n’a requis aucune modification.
- 13 tests du comparateur réussis. Les contrôles de confidentialité (`verifier-sensible`), de neutralité (`verifier-neutre`) et la recherche ciblée d’adresses IP et de noms dans cette fiche ont été effectués.

## État laissé et questions

CX-33 mesuré et documenté. Relecture de la version école par le chef avant envoi.

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quel effectif définitif retenir ? | Remplacer 14 à réception de l’effectif confirmé et refaire la comparaison concernée. | Chef |
| 2 | Les affectations de groupes et de surveillances sont-elles confirmées ? | Faire confirmer les points de codage à la relecture avec l’école. | Chef |
| 3 | Comment suivre les résultats Timefold invalides ? | Relire les cas `h10_unavailable` et décider d’une investigation dédiée. | Coordinateur |

## Publication par le chef

Si le chef publie la branche d’étude après relecture, depuis le dossier de mission.

```powershell
git push origin etude/mot-14-cas-reel
```

## Prompt de reprise

```text
Reprendre MOT-14 / CX-33 sur etude/mot-14-cas-reel. Lire AGENTS.md,
le plan MOT-14 et la fiche du 21 décembre. Les cinq mesures sont contrôlées
et les deux rapports sont à jour hors dépôt. Relire la version école avec
le chef avant envoi, obtenir l’effectif définitif et décider du suivi des
12 cas Timefold h10_unavailable. Vérifier l’état d’E6b avec le coordinateur.
Laisser les données et rapports terrain hors du dépôt et de la boîte.
```