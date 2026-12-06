# Session du 2026-11-30 · QUA-13 · `test/qua-13-recette-automatique`

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUA, hors chantier, conception à la demande du chef |
| Dossier de travail | `..\travaux-planner\qua-13-recette-automatique` |
| Base et dernier commit de conception | `b92a7253` → `6a77d5ce`, suivi du commit du module et de cette fiche |

## Objectif de la session

Reporter le visa donné par Claude20022002 le 30 novembre, selon la consigne du coordinateur de 20 h 12, et corriger le [plan QUA-13](../conception/qualite/qua-13-recette-automatique.md).

## Fait

- `6a77d5ce` consigne le visa et les réponses du chef. Une régression ou une panne d’infrastructure rend la commande et la CI rouges. Les étapes attendues et celles qu’elles bloquent figurent dans la synthèse, avec la fonction qui les rendra jouables. La recette complète est réussie quand les six profils aboutissent et qu’aucune étape ne reste attendue.
- Le même commit rattache le premier accès et le mot de passe oublié depuis le téléphone seul à MOB-11.
- Le commit de clôture inscrit « plan validé » dans le [module QUA](../plan/modules/QUA-qualite-docs.md) et ajoute cette fiche.

## Vérifié

- `node scripts/verifier-neutre.mjs` réussi, sept exceptions justifiées. Diff et liens locaux contrôlés. Zéro parcours exécuté, livraison documentaire.
- L’index du worktree est en lecture seule dans ce bac à sable. Les deux commits sont dans les métadonnées de livraison et les fichiers sont en place dans le worktree. Bundle incrémental `..\qua-13-recette-automatique-livraison\qua-13-recette-automatique-visa.bundle`, base `b92a7253`.

## Questions

Les questions 2 à 7 sont tranchées par le chef. La réalisation du lot a attend une consigne distincte du coordinateur et un environnement où MySQL, le solveur et Playwright peuvent tourner. Le rattachement du changement de mot de passe et de la modification du profil depuis le mobile est à préciser avant le lot d.

## État laissé

QUA-13 → plan validé, en attente du lancement du lot a. Le coordinateur reporte cet état dans `suivi.md`.

## Import local

Depuis le dossier QUA-13, sur `test/qua-13-recette-automatique`, après avoir vérifié que les trois fichiers du bundle sont les seuls écarts du worktree et que l’index est propre. La mise à jour de l’index conserve les fichiers du dossier.

```powershell
$bundleQua = '..\qua-13-recette-automatique-livraison\qua-13-recette-automatique-visa.bundle'
if ((git branch --show-current) -ne 'test/qua-13-recette-automatique' -or (git rev-parse --short=8 HEAD) -ne 'b92a7253') { throw 'Branche ou base différente' }
git bundle verify $bundleQua
if ($LASTEXITCODE -ne 0) { throw 'Bundle non vérifié' }
git fetch $bundleQua refs/heads/test/qua-13-recette-automatique
if ($LASTEXITCODE -ne 0) { throw 'Import local échoué' }
git merge-base --is-ancestor HEAD FETCH_HEAD
if ($LASTEXITCODE -ne 0) { throw 'Avance rapide impossible' }
foreach ($fichierQua in (git diff --name-only HEAD FETCH_HEAD)) {
    if ((git hash-object -- $fichierQua) -ne (git rev-parse "FETCH_HEAD:${fichierQua}")) { throw "Fichier différent $fichierQua" }
}
git reset --mixed FETCH_HEAD
git status --short --branch
```

## Commandes pour le chef de projet

Depuis le dépôt principal après import, si le chef souhaite publier la conception séparément.

```powershell
git -C "..\travaux-planner\qua-13-recette-automatique" push -u origin test/qua-13-recette-automatique
gh pr create --base main --head test/qua-13-recette-automatique --title "QUA-13 : conception de la recette automatique" --fill
```

## Prompt de reprise

```text
Reprends QUA-13 dans ..\travaux-planner\qua-13-recette-automatique sur
test/qua-13-recette-automatique. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la mission, le plan validé et cette fiche de session.
Vérifie l’import du bundle depuis b92a7253. Le chef a visé le plan avec un
verdict à deux niveaux. La CI échoue sur régression ou infrastructure.
Les étapes attendues et celles qu’elles bloquent figurent dans la synthèse.
Le premier accès et le mot de passe oublié sur téléphone relèvent de MOB-11.
Après la consigne de lancement du coordinateur, reprendre le lot a dans un
environnement avec MySQL, Timefold et Playwright. Jouer EXP-06 jusqu’à la
première publication sur une même base, puis vérifier le verdict sur une
base neuve avec la révision fautive. Respecte le périmètre de la mission.
Fin de session avec fiche et commits locaux. Le coordinateur tient suivi.md.
Jamais de push ni de gh pour l’agent.
```
