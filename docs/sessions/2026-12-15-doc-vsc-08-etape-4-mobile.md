# Session du 2026-12-15 · VSC-08 étape 4 · `doc/vsc-08-etape-4-mobile`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VSC |
| Dossier de travail | `..\travaux-planner\vsc-08-etape-4-mobile` |
| Dernier commit | le plan : voir `git log -1` |

## Objectif de la session

Plan court de « Mes résultats » dans l'application, sans code. Mission du coordinateur, 15 déc., 11 h 40.

## Plan

[mob-ab-c-vsc-08-mes-resultats.md](../conception/application/mob-ab-c-vsc-08-mes-resultats.md). Partie de `origin/feat/mob-ab-c` (`31c87840`).

## Fait

| Commit | Contenu |
|---|---|
| voir `git log -1` | le plan seul, et cette fiche |

## Vérifié

Aucun test : pas de code. `node scripts/verifier-neutre.mjs` passe : aucun nom d'école écrit en dur (7 exceptions déjà justifiées). La branche part de `feat/mob-ab-c` (`31c87840`). Nommer la branche au push.

## Écarts

Aucun code. L'API étudiante n'a pas de « crédits possibles » : la question 2 le dit, et propose le seul nombre du site.

## Questions

Elles sont au § 3 du plan. Seule la question 2 bloque, et seulement si le chef veut un ratio que l'API n'envoie pas.

## État laissé

- VSC-08 étape 4 → plan écrit, pas visé, pas de code.
- Branche non poussée.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
2. Le code après le visa, et après la fusion du serveur et du site.
3. Les essais, puis l'émulateur sur un créneau libre.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vsc-08-etape-4-mobile" push -u origin doc/vsc-08-etape-4-mobile
```

## Prompt de reprise

```text
Tu reprends VSC-08, étape 4, « Mes résultats » dans l'application,
sur la branche doc/vsc-08-etape-4-mobile,
dans le dossier ..\travaux-planner\vsc-08-etape-4-mobile.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/application/mob-ab-c-vsc-08-mes-resultats.md
et cette fiche.
Fait : plan court, sans code. Rien n'est gardé sur le téléphone.
Questions au § 3. La question 2 (crédits possibles) bloque seulement
si le chef exige un ratio absent de l'API étudiante.
Reste : visa du coordinateur, puis le code après fusion du serveur et du site.
Règles : pas de code hors du plan visé ; git add du fichier nommé ;
jamais de git push nu ; suivi.md et decisions.md non modifiés.
```
