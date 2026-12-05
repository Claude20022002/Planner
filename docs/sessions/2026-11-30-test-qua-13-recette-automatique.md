# Session du 2026-11-30 · QUA-13 · `test/qua-13-recette-automatique`

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUA, hors chantier, conception à la demande du chef |
| Dossier de travail | `..\travaux-planner\qua-13-recette-automatique` |
| Base et dernier commit de travail | `59a688d7` → `cc282be4`, suivi du commit du module et de cette fiche |

## Objectif de la session

Écrire le [plan de QUA-13](../conception/qualite/qua-13-recette-automatique.md) en partant de la [mission](../plan/missions/qua-13-recette-automatique.md), du code de `59a688d7` et de l’étude des parcours par rôle à `3ab7d4ec`.

## Fait

- `cc282be4` propose la recette sur base neuve, six profils, quatre lots et le contrôle sur une version où la séance publiée disparaît. Chaque étape est rattachée à ce qui est jouable ou attendu.
- Ce commit inscrit « plan écrit » dans le module QUA et consigne la remise au coordinateur. La ligne QUA-13 était absente du module à `59a688d7`.

## Vérifié

- `node scripts/verifier-neutre.mjs` réussi, sept exceptions existantes. Contrôle des liens locaux, des trois fichiers livrés et du diff Git. Aucun parcours exécuté dans cette session de conception. Les durées et tailles d’artefact du plan sont à mesurer sur le lot a et sur la recette complète.
- L’index du dépôt lié est en lecture seule pour cette session. Les deux commits sont dans les métadonnées de livraison et les trois fichiers sont dans le dossier de travail. Bundle incrémental `..\qua-13-recette-automatique-livraison\qua-13-recette-automatique.bundle`, depuis `59a688d7`.

## Questions

La question 1 est tranchée pour la rédaction du plan. Les questions 2 à 7 du § 3 sont au chef. Elles couvrent le mode d’exécution, la CI et son budget, l’artefact, le découpage, le profil Android et les exceptions de préparation. L’attribution de la réalisation se précise au lancement des lots.

## État laissé

QUA-13 → plan écrit, en attente de relecture du coordinateur puis de validation du chef. BIB-06 attend la recette MinIO. Les plans RHP-01, DOC-01, INS-01 et FIN-01 préparent des parcours encore attendus. Le premier lot se concentre sur l’administration, de la base neuve au mois publié.

## Reste à faire, dans l’ordre

1. Le coordinateur importe le bundle, relit la conception et transmet le plan et ses questions au chef. Il reprend les suites de l’étude dans le suivi.
2. Le chef valide le plan et arbitre les questions. Le visa est consigné avant le code.
3. Reprendre le lot a une fois autorisé, puis traiter les dépendances avant chaque lot d’usage.

## Import local

Depuis le dossier QUA-13, vérifier que la branche est `test/qua-13-recette-automatique`, que `HEAD` est `59a688d7`, que l’index est propre et que les trois fichiers de livraison sont les seuls écarts du dossier. Vérifier leur contenu contre les objets du bundle avant l’avance du pointeur local. Le changement d’index ci-dessous conserve les fichiers du dossier.

```powershell
$bundle = '..\qua-13-recette-automatique-livraison\qua-13-recette-automatique.bundle'
git bundle verify $bundle
if ($LASTEXITCODE -ne 0) { throw "Bundle non vérifié" }
git fetch $bundle refs/heads/test/qua-13-recette-automatique
if ($LASTEXITCODE -ne 0) { throw "Import local échoué" }
git merge-base --is-ancestor HEAD FETCH_HEAD
if ($LASTEXITCODE -ne 0) { throw "Avance rapide impossible" }
$fichiersQua = git diff --name-only HEAD FETCH_HEAD
foreach ($fichier in $fichiersQua) {
    $objetLocal = git hash-object -- $fichier
    $objetAttendu = git rev-parse "FETCH_HEAD:${fichier}"
    if ($objetLocal -ne $objetAttendu) { throw "Fichier différent : $fichier" }
}
git reset --mixed FETCH_HEAD
git status --short --branch
```

## Commandes pour le chef de projet

Depuis le dépôt principal après import et relecture.

```powershell
git -C "..\travaux-planner\qua-13-recette-automatique" push -u origin test/qua-13-recette-automatique
gh pr create --base main --head test/qua-13-recette-automatique --title "QUA-13 : conception de la recette automatique" --fill
```

## Prompt de reprise

```text
Reprends QUA-13 dans ..\travaux-planner\qua-13-recette-automatique sur
test/qua-13-recette-automatique. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la mission, la conception et cette fiche. Vérifie
l’import du bundle depuis 59a688d7. Le plan seul a été rédigé et attend la
relecture du coordinateur puis le visa du chef sur les questions 2 à 7.
Relis l’étude à 3ab7d4ec et revalide les dépendances livrées sur main.
Après le visa consigné et le lancement du lot a, jouer EXP-06 jusqu’à la
première publication sur la même base et montrer le rapport en succès puis
l’échec sur la révision fautive. Respecte le périmètre de mission.
Fin de session avec fiche et commits locaux. Le coordinateur tient suivi.md.
Jamais de push ni de gh pour l’agent.
```
