# Session du 2026-12-21 · EDT-09 E2 (plan de travail) · `doc/edt-09-e2-plan-travail`

| | |
|---|---|
| Fait par | Claude (Sonnet 5.5), intégratrice, voie des écrans, mission d'équipe « studio de planification » |
| Chantier | EDT |
| Dossier de travail | `..\travaux-planner\edt-09-e2-plan` |
| Dernier commit | `816a03d2` (plan) ; la fiche suit dans le commit suivant |

## Objectif de la session

Poser dans le dépôt le plan de travail d'E2 (écrans en lecture du studio), rédigé hors dépôt, pour que le coordinateur réponde à ses 15 questions. Aucun code.

## Plan

[edt-09-e2-plan-travail.md](../conception/emploi-du-temps/edt-09-e2-plan-travail.md). Il exécute [EDT-09](../conception/emploi-du-temps/edt-09-studio-planification.md) (§ 4, § 8, § 9 étape 2) et l'[avenant nOS](../conception/emploi-du-temps/edt-09-avenant-nos.md). Brouillon : il ne change pas les plans visés.

## Fait

- `816a03d2` : plan de travail ajouté tel que rédigé ; seule modification, la référence de départ (`origin/main` = `8220a2e2` au lieu de `f406781f`).
- Fiche de session (ce fichier).

## Vérifié

- Seul le plan est dans le commit ; `verifier-sensible` : rien à signaler.
- Faits du plan **non revérifiés** dans cette session : état d'EDT-03 (R-A2a `c61f10cd`, rien d'autre), absence de la relecture de Cursor sur E1. Le pas 0 les refait le jour de la fusion d'EDT-03.
- Aucun test : document seul.

## Questions

Les 15 questions du § 7 du plan restent ouvertes, au coordinateur. La 1 (emplacement) a été **appliquée comme proposée** d'après la consigne du chef ; à confirmer. À remonter au chef si le coordinateur le juge : question 13 (qui voit l'entrée de menu, choix de produit).

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Emplacement du plan | appliqué comme proposé | à confirmer |
| 2 à 15 | voir le § 7 du plan | | en attente du coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 E2 → plan de travail écrit, en attente de réponses ; **E2 attend la fusion d'EDT-03**.
- Chantier EDT : inchangé.

## Reste à faire, dans l'ordre

1. Le coordinateur répond au § 7 (surtout 2, 3, 5, 8, 15), relaie la question 3 à Codex avant la fin d'EDT-03.
2. Fusion d'EDT-03 ; pas 0 du plan (relevé, essai jetable du seul arrêt de tabulation de FullCalendar).
3. Accord du coordinateur (ou du chef) sur le plan, puis pas 1 à 7.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\edt-09-e2-plan" push -u origin doc/edt-09-e2-plan-travail
gh pr create --base main --head doc/edt-09-e2-plan-travail --title "EDT-09 E2 : plan de travail des écrans en lecture" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09 E2 (écrans en lecture du studio), voie des écrans, intégratrice, chantier EDT,
branche doc/edt-09-e2-plan-travail, dossier travaux-planner\edt-09-e2-plan.
Lis d'abord AGENTS.md, docs/plan/equipe.md, la fiche d'équipe de la vague 2, le plan EDT-09 et l'avenant nOS,
docs/conception/emploi-du-temps/edt-09-e2-plan-travail.md et docs/sessions/2026-12-21-doc-edt-09-e2-plan-travail.md.
Fait : plan de travail commité (816a03d2), 15 questions au coordinateur.
Reste : réponses du § 7 ; fusion d'EDT-03 ; pas 0 (relevé) ; accord sur le plan ; puis pas 1 à 7.
Questions en attente : § 7 du plan, surtout 2, 3, 5, 8, 15.
Règles : aucun code d'E2 avant la fusion d'EDT-03 et l'accord sur le plan ; aucune dépendance nouvelle sans le chef ;
guides : npx modern-web-guidance@1.0.4 --telemetry=false ; fiche de session à jour, suivi.md non modifié ;
jamais de git push, aucun co-auteur.
```
