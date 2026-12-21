# Session du 2026-12-20 · QJE-07 (étude) · `etude/qje-07-modele-ia`

| | |
|---|---|
| Fait par | Claude (Sonnet 5.5) |
| Chantier | IAG (étude, hors chantier ouvert) |
| Dossier de travail | `..\travaux-planner\qje-07-modele-ia` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Étude QJE-07 : quel modèle d'IA pour la gestion, fournisseur d'API ou modèle hébergé par Planner. Aucun code.

## Plan

Fiche [qje-07-etude-modele-ia](../plan/missions/qje-07-etude-modele-ia.md) ; livrable : [21-modele-ia-gestion.md](../etude-marche/21-modele-ia-gestion.md). À viser par le chef (pile, légal, coût).

## Fait

- `docs/etude-marche/21-modele-ia-gestion.md` : usages, cinq options (a, a′, b, c, d), coût pour 1, 3 et 10 écoles, loi 09-08, recommandation, plan local par étapes, banc de 20 demandes fictives.
- Cette fiche.

- Reprise du 20 déc. (relecture du coordinateur, 18 h 00) : coûts recalculés (Haiku 5.5 ≈ 2,4 $, Sonnet ≈ 48 $, Opus ≈ 96 $, seuil du GEX44 ≈ 88 écoles) ; pire cas des quotas ≈ 177 $ (≈ 154 €) par école, avec le coût d une question tiré de l hypothèse H (0,000455 $), correction du coordinateur de 18 h 23 ; plafond mensuel par école proposé (10 €) ; option a″ (Claude par Bedrock EU ou Vertex « eu », demande du code) ; ⚠ retiré des prix d'Anthropic, `inference_geo: us` à 1,1 ×. Demande du chef : OpenAI, DeepSeek et Google ajoutés (option a‴), DeepSeek à écarter pour le légal.

## Vérifié

Rien de mesuré : aucun appel de modèle, aucun matériel. Les prix et vitesses viennent de recherches web du 20 déc., marqués ⚠ quand ils sont tiers ou contradictoires (GEX44 : 184 € ou 232,30 € selon la page). Les volumes sont des hypothèses.

## Questions

| N° | Question | Réponse (chef, 20 déc.) | État |
|---|---|---|---|
| 1 | Plafond de coût d'IA | 50 € par mois pour 1 école, 200 € pour 10 | tranchée |
| 2 | Que peut-on envoyer hors du Maroc | texte sans élève ni nom : la règle suffit | tranchée |
| 3 | Langues | français et anglais bloquants, arabe standard mesuré | tranchée |
| 4 | Banc de 20 demandes | fictives, écrites par l'agent, rejouées par le chef | tranchée |

## État laissé

- QJE-07 → étude commitée, **au chef** (recommandation : option a, a′ prête, local sur déclencheurs). `suivi.md` non modifié.
- Reste à décider par le chef : (1) rejouer le banc ; (2) poser les trois questions de l'étude au juriste de C-1 ; (3) valider ou non les déclencheurs du local (§ 7).

## Reste à faire, dans l'ordre

1. Relecture du coordinateur, puis choix du chef.
2. Banc rejoué par le chef (annexe A), résultats dans le tableau.
3. Revérifier les prix sur les pages officielles avant tout contrat.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qje-07-modele-ia" push -u origin etude/qje-07-modele-ia
gh pr create --base main --head etude/qje-07-modele-ia --title "QJE-07 : étude du modèle d'IA pour la gestion" --fill
```

## Prompt de reprise

```text
Tu reprends QJE-07 (étude du modèle d'IA), module IAG, sur la branche etude/qje-07-modele-ia,
dans le dossier ..\travaux-planner\qje-07-modele-ia.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/etude-marche/21-modele-ia-gestion.md et docs/sessions/2026-12-20-etude-qje-07-modele-ia.md.
Fait : étude écrite, recommandation (option a, a′ prête, local sur déclencheurs).
Reste : intégrer les résultats du banc rejoué par le chef et la réponse du juriste ; aucun code.
Règles : questions avant toute supposition ; fiche de session à jour, suivi.md non modifié ; jamais de git push.
