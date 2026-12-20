# Session du 20 décembre 2026 · MOT-14 / CX-33 · calibration

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Branche | `etude/mot-14-cas-reel` |
| Dossier de travail | `..\travaux-planner\mot-14-cas-reel` |
| Version du banc utilisée | `dd12bd91` |

## Objectif et plan

Préparer les variantes de l’avenant 3 sur les valeurs ITC validées par le coordinateur. La [fiche de la session précédente](2026-12-20-etude-mot-14-cas-reel.md) indique la mission et la conception en vigueur.

## Fait et vérifié

- Cinq variantes générées hors dépôt avec la médiane 0,20, le P90 0,48 et la graine 0. Chaque variante contient 18 paires instance–référence.
- Quatre tests d’outillage réussis, dont un passage de bout en bout avec un faux solveur.
- Les 90 paires générées ont passé le contrôle des empreintes et du vérificateur. Pour chaque séance, un contrôle des créneaux compatibles a confirmé qu’il reste au moins une possibilité au regard des indisponibilités. Il tient compte du régime, de l’épinglage, de tous les enseignants et des deux créneaux pour les séances longues.
- Les nombres de fermetures et les plafonds par variante figurent dans le rapport de la boîte Codex.

## État laissé

Les entrées de la campagne CX-33 sont prêtes. Le coordinateur organise la mesure avec le chef après la fin d’E6c. Le chef attend la confirmation de l’effectif de la quatrième classe. La campagne utilise l’hypothèse validée en attendant.

## Reprise et publication

Les commandes de mesure sont dans le rapport CX-33 de 17 h 45, archivé dans `boites/codex/sortie/traites`. Si le chef publie la branche d’étude après la mesure et la relecture, utiliser depuis le dossier de mission.

```powershell
git push origin etude/mot-14-cas-reel
```

## Prompt de reprise

```text
Reprendre MOT-14 / CX-33 sur etude/mot-14-cas-reel. Lire AGENTS.md et les
deux fiches CX-33 du 20 décembre. Les cinq variantes calibrées sont dans
donnees-terrain/cas-reel-s1/cx33-campagne, hors dépôt. Attendre la fin
d’E6c avant que le chef lance la mesure organisée par le coordinateur.
Suivre les commandes du rapport CX-33 de 17 h 45. Attendre 108 passages
et 126 comparaisons par variante. Après réception des résultats, comparer
chaque variante à reference-14, puis mettre à jour rapport.md et
rapport-ecole.md hors dépôt en suivant la fiche précédente.
```
