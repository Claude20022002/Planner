# Session du 2026-12-26 · Relectures de sécurité (équipe 6) · `doc/qua-19-relectures-26-dec`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session VS Code « Relectures sécurité équipe 6 » |
| Chantier | QUA (relectures demandées pour EDT-09 et IAG-02) |
| Dossier de travail | `..\travaux-planner\relectures-securite-26-dec` (extraction partielle : `docs/` et `scripts/`) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Relire quatre lots avant leur fusion, puis vérifier et classer deux signalements. Aucun code écrit, aucune branche relue modifiée.

## Plan

Consigne du chef du 26 déc. Le détail des constats reste hors du dépôt, qui est public : boîte de l'équipe 6, `..\travaux-planner\boites\securite\`, fichiers `2026-12-26-*-verdict-*.md`.

## Fait

| Relecture | Commits relus | Verdict |
|---|---|---|
| EDT-09 E4a (#704), réglage du build de mesure | `434caf110` | prêt |
| IAG-02 4a (#687) | `da8a47183`, `373c53922` | prêt avec réserves |
| EDT-09 P2 (#696), route des problèmes | `6a6ddfeb5`, `512061015`, `b00ce74a9` | à corriger |
| EDT-09 P1-0, vue de l'école | `372840ab4`, `c5bfcc50f` | prêt avec réserves |

- Les deux signalements en attente sont vérifiés et classés ; le coordinateur a les fichiers.
- Réserve 1 de #687 : corrigée par sa session (`9955cd8f5`, main intégrée). Diff relu : c'est la correction demandée, et le code de l'assistant n'a pas changé. La CI reste à relancer.

## Vérifié

- Lecture du code, des tests et des journaux de CI ; fusion de #687 avec `main` simulée par `git merge-tree`.
- Pour P2, un essai de fonctions pures sur des données fictives, hors du dépôt et sans base.
- **Pas lancé** : aucun test unitaire ni d'intégration, aucun parcours, aucun Docker (mémoire du poste). Les mutations citées par les fiches des branches n'ont pas été rejouées.
- Rien n'a été fait sur le serveur de production.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | P1-0 : le chef confirme-t-il qu'une vue de l'école est une liste, sans 404, le 404 restant pour une entité demandée par son identifiant ? | | posée au chef par le coordinateur |
| 2 | P2 : point de droits décrit dans le verdict | | posée au chef par le coordinateur |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) : les quatre relectures sont rendues ; P2 attend une seconde relecture.

## Reste à faire, dans l'ordre

1. Relire la correction de P2 quand le coordinateur donne sa tête.
2. Relire le correctif issu des signalements, s'il est lancé. Une fusion de sécurité revient au chef seul.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\relectures-securite-26-dec" push -u origin doc/qua-19-relectures-26-dec
```

## Prompt de reprise

```text
Tu es l'équipe 6 (sécurité) de Planner. Réponds en français. Tu relis, tu ne codes pas : aucune modification des
branches relues, aucun push, aucune fusion.
Lis d'abord AGENTS.md, docs/plan/README.md, l'état en tête de docs/plan/suivi.md (dossier du coordinateur), puis la
fiche docs/sessions/2026-12-26-doc-qua-19-relectures-26-dec.md, dans
C:\Users\clusa\Desktop\Github Project\travaux-planner\relectures-securite-26-dec.
Les verdicts et leurs détails sont dans C:\Users\clusa\Desktop\Github Project\travaux-planner\boites\securite\
(fichiers 2026-12-26-*-verdict-*.md).
Fait : quatre relectures rendues (E4a prêt ; IAG-02 4a et P1-0 prêts avec réserves ; P2 à corriger) ; deux
signalements vérifiés et classés.
Reste : relire la correction de P2 (#696, dossier edt-09-p2-problemes) sur la tête que donne le coordinateur, point
par point d'après le verdict, tests compris ; puis le correctif issu des signalements, s'il est lancé.
Questions en attente, chez le chef : la confirmation sur P1-0 et le point de droits de P2.
Règles : aucun détail d'une faille ouverte hors de boites\securite\ ; ni test d'intégration, ni parcours, ni Docker
sans l'accord du coordinateur ; rien sur la production ; suivi.md non modifié ; jamais de git push.
```
