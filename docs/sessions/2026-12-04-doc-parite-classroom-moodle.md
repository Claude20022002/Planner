# Session du 4 décembre 2026 · `doc/parite-classroom-moodle`

| | |
|---|---|
| Fait par | Codex |
| Chantier | Étude de marché demandée par le chef et transmise par le coordinateur |
| Dossier de travail | `..\travaux-planner\doc-parite-classroom` |
| Base examinée | `25a3794a` |
| Dernier commit de travail | `e8efbfa9`, suivi du commit de cette fiche |

## Objectif et plan

Recenser par rôle les actions gratuites et les différences de licence dans Classroom Fundamentals, le cœur libre de Moodle et Teams Éducation A1. Croiser l’inventaire avec l’état de Planner, proposer le minimum à rendre gratuit et formuler les décisions à soumettre au chef. Mission documentaire du coordinateur reçue à 11 h 31.

## Fait

- `e8efbfa9` livre l’[étude](../etude-marche/parite-classroom-moodle.md), la comparaison, six parcours gratuits proposés et sept questions.
- Cette fiche fixe l’état et la reprise. Le bundle incrémental porte `refs/heads/doc/parite-classroom-moodle` et a `25a3794a` pour prérequis.

## Vérifié

- 168 lignes sur 300 autorisées, neuf rubriques, 23 actions dans le tableau, 90 URL officielles ouvertes et dix liens locaux vérifiés.
- Vérification des écarts les plus sensibles sur la documentation du produit et celle des licences. Microsoft confirme la sortie d’Office 365 A1 et les conditions distinctes d’A0.
- Contrôles Markdown et `git diff --check` conformes. Zéro test applicatif ou recette sur un compte d’établissement, pour cette étude documentaire.

## Questions et état laissé

Les sept questions figurent à la fin de l’étude. Elles couvrent la portée de la parité, le profil enseignant, les formats et quotas, la confidentialité des avis, l’originalité et le carnet de notes, le guichet et le suivi d’A1. L’étude attend la relecture du coordinateur et les arbitrages du chef. Aucun chantier de développement n’est ouvert par cette étude.

## Import et publication

L’index du dépôt partagé refuse la création d’`index.lock`. Les commits sont dans le bundle, avec les deux Markdown présents dans le dossier de travail. Pour importer depuis `travaux-planner`, vérifier que le statut ne montre que ces deux fichiers non suivis et que le dossier pointe sur la branche attendue et sa base.

```powershell
$brancheParite = 'doc/parite-classroom-moodle'
$bundleParite = '..\boites\codex\sortie\2026-12-04-parite-classroom-moodle.bundle'
git -C doc-parite-classroom status --short --branch
if ((git -C doc-parite-classroom branch --show-current) -eq $brancheParite -and
    (git -C doc-parite-classroom rev-parse --short=8 HEAD) -eq '25a3794a') {
    git -C doc-parite-classroom bundle verify $bundleParite
    if ($LASTEXITCODE -eq 0) {
        git -C doc-parite-classroom fetch $bundleParite "refs/heads/$brancheParite"
        if ($LASTEXITCODE -eq 0) {
            git -C doc-parite-classroom reset --mixed FETCH_HEAD
            git -C doc-parite-classroom status --short --branch
        }
    }
}
```

Après import et relecture, commandes réservées au chef, depuis `travaux-planner`.

```powershell
git -C doc-parite-classroom push -u origin doc/parite-classroom-moodle
gh pr create --base main --head doc/parite-classroom-moodle --title "Étudier la parité gratuite avec Classroom, Moodle et Teams" --fill
```

## Prompt de reprise

```text
Reprends la mission parite-classroom-moodle sur doc/parite-classroom-moodle,
dans ..\travaux-planner\doc-parite-classroom. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche et docs/etude-marche/parite-classroom-moodle.md.
L’étude seule et sa fiche sont livrées. Vérifie l’import du bundle depuis 25a3794a.
Relis les sources et soumets au chef les sept questions de la fin de l’étude.
Rattache ensuite les parcours validés aux fonctions existantes ou soumets les écarts
au chef avant de les ajouter au plan. Aucun développement n’est engagé.
Le coordinateur tient le suivi. Le chef seul publie. L’agent ne lance ni git push ni gh.
```
