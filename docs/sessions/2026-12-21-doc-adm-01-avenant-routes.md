# Session du 2026-12-21 · ADM-01 · `doc/adm-01-avenant-routes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | ADM (bloc B) |
| Dossier de travail | `..\travaux-planner\adm-01-avenant` |
| Dernier commit | `506e8cd6` (point de départ) |

## Objectif de la session

Préparer pour le visa du chef l’avenant des routes métier absentes de l’annexe ADM-01, après le visa du périmètre du lot c (#580).

## Plan

La [conception ADM-01](../conception/administration/adm-01-roles-habilitations.md) et son [annexe](../conception/administration/adm-01-routes.md) fixent la légende et les règles de portée. La consigne du coordinateur du 21 décembre fixe le périmètre à l’avenant et à cette fiche.

## Fait

- [Avenant des routes absentes](../conception/administration/adm-01-avenant-routes-absentes.md) relevé à `506e8cd6`. Chaque ligne indique la garde actuelle, les rôles proposés, la portée, le fichier de routes et, le cas échéant, l’écart pour le visa.
- 174 routes, dont 152 reprises de l’inventaire du 19 décembre et 22 arrivées ensuite. Les ajouts sont répartis entre VSC-15b (11), STA-05 (7) et les sections du Studio quiz (4).
- 65 écarts d’accès reliés aux questions du chef. Le relevé distingue notamment le rôle de compatibilité `admin` des habilitations métier, la vue limitée du référent et les accès propres à l’encadrant de projet.

## Vérifié

- Relevé syntaxique des montages Express et comparaison avec l’annexe sur `origin/main` à `506e8cd6`. 619 déclarations métier ou techniques donnent 618 couples distincts, dont 26 entrées techniques et 418 couples déjà couverts. Les 174 lignes de l’avenant correspondent au complément exact. Sources et numéros de ligne vérifiés.
- `node scripts/verifier-sensible.mjs` sur les fichiers suivis et `node scripts/verifier-neutre.mjs`. Les deux nouveaux fichiers ont été contrôlés séparément avec les mêmes règles de détection des données sensibles. La vérification des accès est statique.

## Questions

Les [questions Q1 à Q15](../conception/administration/adm-01-avenant-routes-absentes.md#questions-pour-le-chef) donnent une proposition pour chaque arbitrage de rôle et de portée. Le visa du chef est attendu.

## État laissé

- ADM-01 · avenant des routes absentes rédigé, à versionner puis à relire et faire viser.
- Le bac à sable Windows a refusé la création de `index.lock` dans les métadonnées Git du worktree. La demande d’autorisation d’exécuter `git add` hors bac à sable a échoué avant exécution. Les deux documents sont sur disque.
- Périmètre de la session · deux documents Markdown. La fiche du module et le suivi sont tenus à partir du visa et du rapport de session.

## Reste à faire, dans l’ordre

1. Chef ou agent disposant d’un accès en écriture à l’index local. Créer le commit demandé après le contrôle de l’index.
2. Coordinateur. Relire l’avenant et transmettre les questions et les propositions au chef.
3. Chef. Trancher les questions, puis viser la version retenue avant tout chantier de code pour ces routes.
4. Coordinateur. Consigner le visa et organiser l’intégration des lignes visées à l’annexe.

## Commandes pour le chef de projet

Depuis le dépôt principal, pour publier la branche et ouvrir la PR de visa.

```powershell
git -C "..\travaux-planner\adm-01-avenant" add -- docs/conception/administration/adm-01-avenant-routes-absentes.md docs/sessions/2026-12-21-doc-adm-01-avenant-routes.md
git -C "..\travaux-planner\adm-01-avenant" diff --cached --check
Push-Location "..\travaux-planner\adm-01-avenant"
node scripts/verifier-sensible.mjs --indexe
git commit -m "ADM-01 : avenant de l'annexe pour les routes absentes (à viser)"
Pop-Location
git -C "..\travaux-planner\adm-01-avenant" push -u origin doc/adm-01-avenant-routes
gh pr create --base main --head doc/adm-01-avenant-routes --title "ADM-01 : avenant de l’annexe pour les routes absentes (à viser)" --fill
```

## Prompt de reprise

```text
Tu reprends l’avenant des routes absentes d’ADM-01 sur doc/adm-01-avenant-routes,
dans ..\travaux-planner\adm-01-avenant. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche et
docs/conception/administration/adm-01-avenant-routes-absentes.md.
Fait sur origin/main à 506e8cd6 : 174 routes, 65 écarts d’accès et 15 questions.
Les deux documents attendent le commit, car le bac à sable a refusé l’écriture de l’index.
Relis les écarts et demande le visa du chef. Avant toute mise en œuvre,
intègre sa réponse dans les documents autorisés par la prochaine consigne.
Pas de code avant le visa. Fiche de session en fin de travail. Ni push ni gh par l’agent.
```
