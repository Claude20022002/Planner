# Session du 5 décembre 2026 · EDT-01 · `feat/edt-01-changement-structurel`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EDT |
| Dossier de travail | `..\travaux-planner\edt-01-structure` |
| Commit du plan | `1f8bad49` |

## Objectif et résultat

Rédiger le [plan court d'EDT-01](../conception/emploi-du-temps/edt-01-changement-structurel.md) à partir de `origin/main` à `0d06663a`. Le plan relève les écritures sur les groupes, enseignements et volumes. Il distingue une session de calcul, les affectations réellement écrites et la publication mensuelle. Il propose un refus HTTP 409, un texte français et anglais et une marche à suivre pour l'administration.

Le plan et la fiche sont les deux commits de `2026-12-05-edt-01-plan.bundle`, sous `refs/codex/edt-01`. L'index Git partagé étant en lecture seule dans cette session, les commits ont été créés dans un dépôt Git isolé. Les deux fichiers sont dans le dossier de mission. Sa branche partagée pointe encore sur `0d06663a`.

## Vérifié

- 85 lignes de plan, 5 questions et 25 liens locaux vérifiés. Le contrôle d'espaces Git passe.
- Zéro test produit exécuté. La livraison contient uniquement le plan et la fiche de session.

## Questions

Les cinq propositions du § 4 sont en attente. Le chef doit trancher le périmètre métier du refus, les séances conservées qui le déclenchent et la marche à suivre pour modifier la structure. Le coordinateur peut régler le verrou et le contrat d'erreur dans le périmètre délégué, puis confirmer le visa applicable.

## État laissé et suite

EDT-01 est au stade de la conception. Le message du coordinateur demande de terminer cette session à la livraison du plan. Reprendre sur message distinct, après visa. Vérifier le moteur de référence au moment de la reprise. Le plan est fondé sur Timefold dans `0d06663a`. Il reprend le style du catalogue d'EDT-03, dont le code attend la fusion de #375.

## Commandes pour le chef de projet

Depuis le dépôt principal, après visa et après avoir vérifié que seules les deux copies du bundle sont présentes dans le dossier de mission. Le mode `--mixed` garde les fichiers de travail.

```powershell
$dossierEdt = '..\travaux-planner\edt-01-structure'
$bundleEdt = (Resolve-Path '..\travaux-planner\boites\codex\sortie\2026-12-05-edt-01-plan.bundle').Path
git -C $dossierEdt fetch $bundleEdt refs/codex/edt-01
git -C $dossierEdt reset --mixed FETCH_HEAD
git -C $dossierEdt status --short --branch
git -C $dossierEdt push -u origin feat/edt-01-changement-structurel
gh pr create --base main --head feat/edt-01-changement-structurel --title "EDT-01 : refus des changements structurels" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-01 sur feat/edt-01-changement-structurel, dans ..\travaux-planner\edt-01-structure.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, ta boîte Codex, le plan
docs/conception/emploi-du-temps/edt-01-changement-structurel.md et cette fiche.
Le plan et la fiche sont dans 2026-12-05-edt-01-plan.bundle sous refs/codex/edt-01.
Vérifie que les commits ont été importés et que le message de reprise confirme le visa et les réponses.
Vérifie la branche de référence de la génération. Si le code contredit le plan, fais valider le plan corrigé.
Après validation, implémente le refus et la marche à suivre, puis exécute les tests du § 7.
Commite localement et livre par bundle. Ne modifie ni suivi.md ni decisions.md. N'utilise ni push ni gh.
```
