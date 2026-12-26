# Mission · QJE-07 (étude) · quel modèle d'IA pour la gestion : fournisseur ou modèle hébergé par Planner

| | |
|---|---|
| État | **close** : étude fusionnée le 20 déc. (#575, `34c58887`) ; décisions au chef |
| Agent | session Claude (ou l'agent supplémentaire du chef) |
| Modèle recommandé | le plus capable : choix de pile, coût et loi 09-08 |
| Attribuée le | 2026-12-20, par le coordinateur ; demande du chef du 20 déc. (« l'étude sur le modèle pour la gestion a-t-elle été faite ? notre propre modèle en local sur un serveur ? ») |
| Module | [IAG](../modules/IAG-ia.md) · QJE-07 (fournisseur d'IA en production, « à faire ») |
| Fonction | étude seule, **aucun code** : comparer un fournisseur d'API et un modèle ouvert hébergé par Planner pour les usages d'IA du produit (assistant de planification IAG-02, génération de quiz, aide à la gestion), et proposer un choix au chef · taille M |
| Branche | `etude/qje-07-modele-ia`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\qje-07-modele-ia` |
| Plan de conception | l'étude elle-même : `docs/etude-marche/21-modele-ia-gestion.md` · à viser par le chef (pile, légal, coût) |

## Ce que l'étude doit dire

1. **Les usages**, tirés du code et des plans (IAG-02, quiz par l'IA, IAG-01) : pour chacun, ce qui part au modèle, la taille des demandes, la fréquence estimée pour une école de taille moyenne, le besoin de qualité (raisonnement, français, arabe, sortie structurée).
2. **Les options**, chacune avec ses chiffres et ses sources datées : (a) fournisseur d'API (dont celui visé par Q-16 et Q-24) ; (b) modèle ouvert hébergé sur un serveur à nous, avec GPU loué ; (c) modèle ouvert sur processeur seul, sur le serveur actuel (rappel : Ollama a été retiré du serveur partagé le 15 nov. faute de mémoire) ; (d) mélange : modèle local pour ce qui touche des données personnelles, fournisseur pour le reste.
3. **Pour chaque option** : coût mensuel pour 1, 3 et 10 écoles ; qualité attendue sur nos usages (un petit banc de 20 demandes réelles anonymisées, rejoué si possible) ; délai de réponse ; exploitation (mises à jour, sauvegarde, supervision) ; **loi 09-08** et transfert de données hors du Maroc ; ce qui reste chez l'école.
4. **Une recommandation** au chef, avec ce qu'on écarte et pourquoi, et un plan par étapes si l'hébergement local est retenu (matériel, serveur, mesure avant achat).

## Périmètre d'écriture

`docs/etude-marche/21-modele-ia-gestion.md` (nouveau), ses images sous `docs/etude-marche/images/21/`, sa fiche de session. Aucun code, aucun appel réel à un fournisseur avec des données de l'école, aucune clé dans le dépôt.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : étude QJE-07, quel modèle d'IA pour la gestion (fournisseur ou modèle hébergé par Planner), module IAG.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche docs/plan/missions/qje-07-etude-modele-ia.md (branche doc/coordination-2026-12-14-soir tant qu'elle n'est pas sur main),
docs/plan/modules/IAG-ia.md, docs/conception/ia/iag-02-assistant-planification.md et les lignes « Haiku », « 09-08 » et « Ollama » de docs/plan/decisions.md.
Branche : etude/qje-07-modele-ia, depuis origin/main, dans le dossier ..\travaux-planner\qje-07-modele-ia.
Étude seule, aucun code. Pose d'abord tes questions au chef (numérotées, chacune avec ta proposition), puis écris docs/etude-marche/21-modele-ia-gestion.md selon les quatre points de la fiche, chaque chiffre avec sa source et sa date.
Dépôt public : aucune IP, aucune donnée réelle d'école, aucune clé.
Règles : questions avant toute supposition ; fiche de session en fin de session ; suivi.md non modifié ; tout est commité ; jamais de git push ; aucun co-auteur Claude dans les commits ; écrire au chef en français.
Quand tu as fini, dis-le : le coordinateur relit, puis le chef tranche.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-20 | fiche écrite par le coordinateur | — |
| 2026-12-20, 18 h 00 | relecture de #575 (`cf33932f`) par le coordinateur | **à corriger** : (a) Haiku ≈ 2,4 $ par école (pas 2,7 $), Sonnet partout ≈ 48 $, Opus ≈ 96 $, seuil du GEX44 ≈ 88 écoles ; (b) pire cas des quotas ≈ 177 $ par école avec les questions, au-dessus du plafond : le dire et proposer un plafond par école ; (c) ajouter Claude par Vertex AI (« eu ») ou Bedrock (Europe), à vérifier, avec le code qu'il demande ; (d) retirer ⚠ des prix d'Anthropic, confirmés. Méthode et recommandation tiennent |
| 2026-12-20, 18 h 23 | deuxième relecture (`2101f46d`) | **à corriger, deux points** : (1) « 80 écoles » reste au § 1 (point 1) et au § 7 (point 3) : écrire 88 ; (2) pire cas des quotas : le coût d'une question (0,00097 $) est celui d'un quiz divisé par huit, pas l'hypothèse H du § 2 (1 500 / 400 jetons, soit 0,000455 $) ; avec H, les questions coûtent ≈ 40 $ et le total ≈ 177 $ (≈ 154 €). Garder H, ou dire pourquoi une question coûte un huitième de quiz. Le reste est juste : cascade de Haiku, Sonnet et Opus, a″ (Bedrock EU ≈ 2,65 $), a‴ (GPT-6 Luna ≈ 1,9 $, DeepSeek ≈ 2,5 à 5,0 $, Gemini ≈ 5,1 $, recalculés), DeepSeek écarté pour une école réelle, plafond par école (10 €, alerte à 80 %) présenté comme une proposition au chef |
| 2026-12-20, 19 h 06 | troisième relecture (`7629f850`) : les deux retouches faites (88 écoles ; pire cas ≈ 177 $ avec l'hypothèse H), rien d'autre ; contrôle des secrets vert ; CI verte (7 contrôles) | **fusionnée** (`34c58887`) |
