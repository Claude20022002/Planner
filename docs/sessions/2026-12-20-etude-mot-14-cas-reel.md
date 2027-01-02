# Session du 20 décembre 2026 · MOT-14 / CX-33 · `etude/mot-14-cas-reel`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-cas-reel` |
| Dernier commit de code | `b949da7` |

## Objectif et plan

Préparer l’avenant 3 du cas réel avant la nouvelle mesure. La mission validée est `docs/plan/missions/cx-33-cas-reel-avenant-3.md` sur `origin/doc/coordination-2026-12-14-soir`. Elle prolonge la [conception CX-31](../conception/moteur-planification/mot-14-cas-reel.md).

## Fait

- `b949da7` applique l’exception de surveillance au comparateur du cas réel sur les seules leçons d’ombre déclarées, épinglées au même créneau que leur principale. Les conflits de salle et les chevauchements avec les autres surveillances sont contrôlés. E6 et E6c gardent leur vérification habituelle.
- Les outils externes préparent cinq variantes à partir des sources locales. La référence utilise 14 élèves pour la quatrième classe, dont deux groupes de 7. Une variante reprend l’effectif 16. Les trois autres varient les disponibilités médianes, les disponibilités au P90 et le poids des trous séparément à partir de la référence à 14.
- Le calcul ITC groupe les parts par cours, y compris celles à zéro. Il calcule la médiane et le P90 au rang supérieur. Le tirage à graine fixe sature quand les créneaux protégés ne permettent pas d’atteindre la cible. Le manifeste garde le nombre d’enseignants plafonnés et les fermetures effectives.
- La synthèse additionne les trous sur les feuilles des deux classes de première année et publie le total de minutes, le nombre de groupes-jours et la moyenne pour chaque jour. Pour la régularité, une séance placée est comparée si le même cours est prévu dans au moins une semaine adjacente avec témoin retenu. Elle est stable si elle retrouve le même jour et la même heure dans une de ces semaines. Les appariements tiennent compte des multiplicités sans compter deux fois une séance. Les ombres sont exclues. La synthèse donne aussi le nombre de séances placées et de semaines retenues.
- Les comparaisons CX-33 portent le décompte corrigé des surveillances. Le journal des passages conserve le décompte du vérificateur générique utilisé par le service et l’attribution de chaque moteur.

## Vérifié

- Vérificateur, comparateur et lanceur CX-31 : 165 tests et 1 862 sous-tests réussis. Les deux cas fictifs testent une ombre en salle distincte ou en conflit de salle, ainsi qu’un tiers épinglé ou libre.
- Outils locaux : 4 tests réussis. Calibration fictive en .ectt et JSON, interdiction des numéros pairs, protection du créneau observé et du créneau de secours, régularité, trous et exclusion des relais. Le faux solveur produit 108 passages et 126 comparaisons de bout en bout.
- Sources locales : 54 paires validées pour les références à 14 et 16 et le poids doublé. Les 36 paires des variantes simulées ont passé un contrôle aux bornes 0 et 1. Les taux de campagne attendent la calibration ITC.
- Le dépôt partagé refuse l’écriture de son index. Les commits locaux et le bundle proviennent d’un dépôt Git isolé portant la branche de mission.

## État laissé

MOT-14 / CX-33 est prêt pour calibration ITC, puis mesure après E6c. Les deux rapports terrain seront mis à jour à réception des résultats. L’effectif de 14 reste provisoire jusqu’à la confirmation de l’école.

## Reprise et publication

Depuis le dossier de mission, vérifier puis importer la référence du bundle.

```powershell
git bundle verify ..\boites\codex\sortie\cx-33.bundle
git fetch ..\boites\codex\sortie\cx-33.bundle refs/codex/cx-33:refs/codex/cx-33
git merge --ff-only refs/codex/cx-33
```

Après mesure et relecture, si le chef publie cette étape sur la branche d’étude existante.

```powershell
git push origin etude/mot-14-cas-reel
```

## Prompt de reprise

```text
Tu reprends Planner MOT-14 / CX-33 sur etude/mot-14-cas-reel.
Lis AGENTS.md, le plan MOT-14, la mission d’avenant 3 sur
origin/doc/coordination-2026-12-14-soir et cette fiche. Vérifie et importe
le bundle CX-33. Les outils et les données sont dans donnees-terrain/cas-reel-s1
hors du dépôt. Suis les commandes du rapport CX-33 dans boites/codex/sortie.
Le coordinateur calcule la médiane et le P90 ITC sur les seules impaires,
puis transmet les deux valeurs et récupère les cinq mesures. Il faut
108 passages et 126 comparaisons par variante. Après réception, mets à jour
rapport.md et rapport-ecole.md hors dépôt. Comparer d’abord les variantes
une à une à reference-14. Publier les dénominateurs, séparer les relais
et utiliser le décompte des surveillances de comparaisons.jsonl.
```
