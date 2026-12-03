# Session du 28 novembre 2026 · `etude/parcours-par-role`

| | |
|---|---|
| Fait par | Codex |
| Chantier | Étude hors chantier, demandée par le chef le 26 novembre |
| Dossier de travail | `..\travaux-planner\parcours-par-role` |
| Dernier commit de travail | `9bb01403` (plan), suivi du commit de cette fiche |

## Objectif de la session

Proposer au coordinateur un plan court pour relever ce qui manque, casse ou est masqué dans les parcours de chaque rôle. La [fiche de mission](../plan/missions/etude-parcours-par-role.md) prévoit la validation de ce plan avant l’étude.

## Fait

- `9bb01403` ajoute le [plan d’étude](../conception/qualite/etude-parcours-par-role.md) seul. Il décrit six parcours, la méthode de vérification et le tableau attendu dans le rapport.
- Le commit de cette fiche consigne les contrôles et la reprise. Git a refusé la création d’`index.lock` dans le dossier de travail. Les deux commits sont livrés dans le bundle prévu par le coordinateur.

## Vérifié

- Base locale et `origin/main` à `3daf2771`. Les sources de rôle citées dans le plan ont été localisées. Le dossier `frontend/tests/parcours/` contient 48 fichiers suivis, dont 37 `*.spec.cjs`.
- `git diff --cached --check` conforme pour le plan. Contrôle documentaire, zéro test applicatif exécuté.

## État laissé

- Étude des parcours par rôle → plan proposé, en attente de validation par le coordinateur. Le rapport d’étude suivra cette validation.
- VIT-24 → le coordinateur a retenu la proposition de recette arabe. Les questions 1 à 4 sont au visa du chef avec la planche.

## Reste à faire

1. Le coordinateur vérifie le bundle et importe ses deux commits. Depuis le dossier `parcours-par-role`, les commandes d’import sont les suivantes si `HEAD` est encore `3daf2771` et l’index est vide de changements. Les deux Markdown sont déjà présents dans le dossier de travail.

   ```powershell
   git bundle verify "..\parcours-par-role-livraison\parcours-par-role.bundle"
   if ($LASTEXITCODE -eq 0) {
       git fetch "..\parcours-par-role-livraison\parcours-par-role.bundle" refs/heads/etude/parcours-par-role
       if ($LASTEXITCODE -eq 0) {
           git merge-base --is-ancestor HEAD FETCH_HEAD
           if ($LASTEXITCODE -eq 0) {
               git reset --mixed FETCH_HEAD
               git status --short --branch
           }
       }
   }
   ```

2. Le coordinateur valide le plan ou indique les ajustements à faire et reporte l’état de la mission dans `suivi.md`.
3. À la validation, réaliser l’étude au SHA d’`origin/main` retenu, puis livrer le rapport et sa couverture par rôle.

## Commandes pour le chef de projet

À la publication de l’étude, après import de la livraison et relecture du coordinateur, depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\parcours-par-role" push -u origin etude/parcours-par-role
gh pr create --base main --head etude/parcours-par-role --title "Étude des parcours par rôle" --fill
```

## Prompt de reprise

```text
Tu reprends l’étude hors chantier « ce qui manque dans les parcours, rôle par rôle » sur
etude/parcours-par-role, dans ..\travaux-planner\parcours-par-role.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex et la mission
docs/plan/missions/etude-parcours-par-role.md. Vérifie l’import du bundle et le visa du
coordinateur sur docs/conception/qualite/etude-parcours-par-role.md avant de commencer.
Rédige docs/recette/parcours-par-role.md avec les six tableaux, les preuves par étape,
la gravité, les liens vers le plan, les écarts aux exigences et la couverture des parcours.
Utilise le périmètre de la mission. Écris la fiche de session, commite et dépose le rapport
dans la boîte Codex. Toute question produit remonte au chef. Pas de git push ni de gh.
```
