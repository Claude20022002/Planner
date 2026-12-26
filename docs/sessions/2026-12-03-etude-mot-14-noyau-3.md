# Session du 3 décembre 2026 · MOT-14 · CX-10 B

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, étude demandée par le chef |
| Dossier de travail | `..\travaux-planner\mot-14-noyau` |
| Branche | `etude/mot-14-noyau` |
| Dernier commit de code | `1b4c47f6` |

## Plan et réalisation

[TASK-CX-10](../../bench/tasks/TASK-CX-10-kernel-declared.md), après [la recette de la partie A](2026-12-03-etude-mot-14-noyau-2.md). Chaque variante a été mesurée seule, sans démarrage à chaud, au profil `core` comme dans CX-09, à 60 secondes de limite externe avec un fil de recherche. S5 et S6 sont générées avec la graine de chaque essai. comp07 et l’instance synthétique du supérieur privé proviennent des fichiers JSON de `..\instances-mot14`. Les références ont été mesurées avant les variantes, sur le même poste partagé.

| Instance | Graine | Référence | Guidage | Filtre | Étalonnage | Descente |
|---|---:|---:|---:|---:|---:|---:|
| S5-tight | 101 | 1 149 | 1 164 | 1 149 | 1 002 | 1 057 |
| S5-tight | 102 | 1 219 | 1 162 | 1 196 | 1 059 | 1 152 |
| S6-tight | 101 | 2 338 | 2 309 | 2 323 | 2 009 | 2 174 |
| S6-tight | 102 | 2 466 | 2 390 | 2 441 | 2 023 | 2 270 |
| comp07 | 101 | 2 630 | 2 549 | 2 611 | 2 451 | 2 478 |
| comp07 | 102 | 2 623 | 2 522 | 2 611 | 2 590 | 2 446 |
| private-2000-tight-201 | 101 | 12 974 | 12 671 | 12 974 | délai dépassé | délai dépassé |
| private-2000-tight-201 | 102 | 12 839 | 12 456 | 12 731 | 11 796 | 12 202 |

Le tableau donne C pour chaque planning vérifié sur les 40 essais initiaux. Les deux délais dépassés sont intervenus avec 89 et 90 % de charge CPU globale. Les reprises de ces mêmes cellules ont livré C = 11 827 pour l’étalonnage et C = 12 300 pour la descente, contre 12 974 pour la référence.

- **Filtre activé par défaut.** Il écarte les collisions certaines de salle, d’enseignant et de groupe sur les déplacements et échanges simples avant de modifier les compteurs. Les autres règles dures sont évaluées par le delta. Il rend huit plannings vérifiés. C baisse sur six cellules, de 12 à 108 points, et reste égal sur deux. Le nombre d’évaluations avec application du delta diminue de 72 à 87 %. À budget de coups fixe, le test retrouve les mêmes coûts successifs et le même témoin.
- **Guidage disponible pour rejouer l’essai.** Les pénalités unitaires et les compteurs d’enseignement et de journée orientent le choix de la leçon et du créneau. C baisse sur sept cellules et augmente de 15 points sur S5 avec la graine 101.
- **Étalonnage et descente disponibles pour rejouer les essais.** L’étalonnage estime la température d’après la hausse médiane et la longueur du cycle d’après la fréquence des hausses faisables. La descente reprend le meilleur témoin pour les dix dernières secondes et accepte les améliorations strictes. Tous leurs essais exploitables, reprises comprises, améliorent C. Les délais initiaux restent comptés dans la décision d’activer seulement le filtre. La mesure ne permet pas d’attribuer ces délais aux variantes.

## Commits et état laissé

- `185a37f5` ajoute les contraintes déclarées et l’arrêt au premier témoin. `9ff42226` livre la fiche A.
- `1f7018e2` ajoute les quatre variantes et la campagne reproductible. `1b4c47f6` active le filtre.
- CX-10 est prêt pour la relecture et la recette du coordinateur. Les commits ont été créés dans un dépôt local isolé, avec la base commune `68ba7265`. Le fichier du module et le suivi sont dans le périmètre du coordinateur.

## Vérifié

`pytest bench/kernel -q` a réussi les 36 tests en 49,25 s avec le filtre activé. La suite reprend le contrôle du delta et du vérificateur, puis vérifie une expulsion IFS fondée uniquement sur une règle déclarée, l’identité du chemin accepté avec et sans filtre à graine et budget fixes et la validité des témoins des trois variantes expérimentales.

## Intégration et recette

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx10.bundle" refs/heads/etude/mot-14-noyau
..\bench-venv\Scripts\python.exe -Bm pytest bench/kernel -q
..\bench-venv\Scripts\python.exe -B -m bench.kernel.mesures S5-tight S6-tight comp07 private-2000-tight-201 --seconds 60 --instances '..\instances-mot14' --ablations base guide filtre etalonnage descente --sortie 'bench/.local/kernel/cx10-relecture.jsonl'
```

Après l’intégration, le chef peut publier la branche d’étude.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

## Prompt de reprise

> Reprends MOT-14 après CX-10 sur `etude/mot-14-banc-solveur`. Lis AGENTS.md, le contrat, TASK-CX-10 et les deux fiches CX-10. Importe le bundle final et relance la recette du noyau. Le filtre des collisions est activé en recherche courante. Les quatre variantes peuvent être rejouées avec `--ablations`. Les relevés locaux sont dans `bench/.local/kernel/cx10-base.jsonl`, `cx10-ablations.jsonl` et `cx10-reprises.jsonl`. Un seul calcul lourd à la fois. Garde les jeux de verdict scellés.
