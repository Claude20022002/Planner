# Session du 2026-12-28 · MOB-26 · `etude/mob-26-donnees-usage`

| | |
|---|---|
| Fait par | session Claude « Recettes du téléphone » |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-26-donnees-usage` |
| Point de départ | `origin/main` `c003fa528` |

## Objectif de la session

Écrire le plan de la collecte de données d'usage de l'application mobile, demandée par le chef le 28 déc. Sans code.

## Fait

- Le plan : [mob-26-donnees-usage.md](../conception/application/mob-26-donnees-usage.md). Six questions au chef en tête, chacune avec une proposition.

## Vérifié

- Tout est lu dans le code ; rien n'a été lancé, hors le contrôle de neutralité.
- Le journal du serveur note l'adresse IP de chaque requête en production, donc aussi de l'envoi quotidien : le plan le dit (§ 7).

## État laissé

- MOB-26 → plan écrit, **en attente de la validation du chef, seul**.
- Identifiant MOB-26 à confirmer par la coordination de VS Code. Numéro de migration à réserver.
- `docs/envois-sortants.md` et le registre des traitements ne changent qu'avec le code.

## Reste à faire, dans l'ordre

1. Les réponses du chef aux six questions, puis sa validation.
2. Les points du juriste (§ 7), avant toute donnée réelle.
3. Le code, dans l'ordre du § 9.

## Prompt de reprise

```text
Tu reprends MOB-26 (mesure de l'usage de l'application mobile), branche etude/mob-26-donnees-usage,
dossier ..\travaux-planner\mob-26-donnees-usage.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le skill protection-donnees,
puis docs/conception/application/mob-26-donnees-usage.md et cette fiche.
Fait : le plan. Reste : les six réponses du chef et sa validation, seul à pouvoir la donner.
Aucun code avant. Numéro de migration à demander à la coordination. Jamais de git push.
```
