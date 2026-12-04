# Session du 28 novembre 2026 · `etude/parcours-par-role` · étude

| | |
|---|---|
| Fait par | Codex |
| Chantier | Étude hors chantier, à la demande du chef |
| Dossier de travail | `..\travaux-planner\parcours-par-role` |
| Base examinée | `3daf277185c2934ebd1752deaff1b44e0c5352da` |
| Dernier commit de travail | `35327c14`, suivi du commit de cette fiche |

## Objectif de la session

Rendre l’étude des six rôles, les preuves, la couverture et la liste de travaux demandée par le chef pour préparer QUA-13.

## Fait

- `0c737ab3` consigne le visa du coordinateur et la séparation entre Quiz et Jeux pédagogiques dans le [plan](../conception/qualite/etude-parcours-par-role.md).
- `35327c14` livre le [rapport](../recette/parcours-par-role.md), avec 58 étapes portant un statut et 43 suites chiffrées réparties par rôle. Il retrace aussi la création du premier admin et le chemin à concevoir pour une base neuve.
- Cette fiche consigne la reprise. Le bundle est incrémental à partir de `cd8f5df2`, déjà importé avant la session.

## Vérifié

- 48 fichiers repérés dans `frontend/tests/parcours/`, dont 37 fichiers de scénarios. Lecture ciblée des actions et assertions attribuées aux rôles. Playwright `--list` collecte 110 cas. Aucun cas Playwright lancé. L’accès au moteur Docker est refusé pour cette session et l’environnement de parcours attend un MySQL de test et un solveur.
- 16 tests unitaires web réussis sur 5 fichiers, 0 échec, avec Node 22 et données fictives. Sections d’accueil, redirections, fuseau, semaine et brouillon Quiz.
- 227 lignes et 515 liens dans le rapport au contrôle. Chemins locaux et numéros de ligne vérifiés, six tableaux et preuves pour chaque statut et suite. `git diff --cached --check` conforme.
- Sur téléphone, axe-core, performance réseau et intégrations, les résultats restent à établir en recette. L’étude repose sur le SHA indiqué et sur les décisions connues pour les dépendances.

## État laissé

Étude livrée en bundle pour relecture du coordinateur. Le chef doit arbitrer les nouveaux comportements, en particulier le premier compte depuis l’écran, l’accès mobile après mot de passe provisoire et la lecture du relevé par le vacataire. Le coordinateur rattache les suites aux lots existants, range les propositions sans numéro et prépare QUA-13 après les travaux bloquants.

## Import local et publication

Depuis le dossier `parcours-par-role`, vérifier que `HEAD` est `cd8f5df2` et que l’index est vide. Les Markdown de livraison sont déjà présents dans le dossier de travail.

```powershell
git bundle verify "..\parcours-par-role-livraison\parcours-par-role-etude.bundle"
if ($LASTEXITCODE -eq 0) {
    git fetch "..\parcours-par-role-livraison\parcours-par-role-etude.bundle" refs/heads/etude/parcours-par-role
    if ($LASTEXITCODE -eq 0) {
        git merge-base --is-ancestor HEAD FETCH_HEAD
        if ($LASTEXITCODE -eq 0) {
            git reset --mixed FETCH_HEAD
            git status --short --branch
        }
    }
}
```

Commandes du chef après import et relecture, depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\parcours-par-role" push -u origin etude/parcours-par-role
gh pr create --base main --head etude/parcours-par-role --title "Étude des parcours par rôle" --fill
```

## Prompt de reprise

```text
Reprends etude/parcours-par-role dans ..\travaux-planner\parcours-par-role. Lis AGENTS.md,
docs/plan/README.md, docs/plan/suivi.md, la mission et le rapport docs/recette/parcours-par-role.md.
Le plan et l’étude sont livrés dans parcours-par-role-etude.bundle. Vérifie l’import à partir de
cd8f5df2. Relis les 43 suites, relève les arbitrages produit pour le chef et rattache les travaux au
plan sans modifier suivi.md sur la branche d’étude. QUA-13 se prépare après les travaux bloquants
avec six profils fictifs et un premier compte sur base neuve. Pour la recette, reprendre le tableau
des écarts et les contrôles restés ouverts. Jamais de git push ni gh pour l’agent.
```
