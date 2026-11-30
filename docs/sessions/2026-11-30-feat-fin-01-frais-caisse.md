# Session du 2026-11-30 · FIN-01 · `feat/fin-01-frais-caisse`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | FIN (hors chantier : conception seule, exception du chef) |
| Dossier de travail | `..\travaux-planner\fin-01-frais-caisse` |
| Dernier commit | *(après commit)* |

## Objectif de la session

Plan FIN-01 (XL, 5 lots), après corrections DOC-01 / INS-01.

## Plan

[docs/conception/finance/fin-01-frais-caisse.md](../conception/finance/fin-01-frais-caisse.md) — en attente de relecture coordinateur puis visa du chef.

## Fait

- Worktree depuis `origin/main`.
- Plan : immutabilité, reçus sans trou, devise, 5 lots ; questions VEN-02 / VSC-02.

## Vérifié

Conception seule.

## Questions

§ 3 (bloquantes 1–10, 13–14, 16).

## État laissé

- FIN-01 → conception (plan écrit, visa)
- Mission étape 3 conception : les quatre plans (RHP, DOC, INS, FIN) sont écrits

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\fin-01-frais-caisse" push -u origin feat/fin-01-frais-caisse
gh pr create --base main --head feat/fin-01-frais-caisse --title "FIN-01 : plan frais, échéanciers, caisse et reçus" --fill
git -C "..\travaux-planner\doc-01-certificats" push
git -C "..\travaux-planner\ins-01-candidatures" push
```

## Prompt de reprise

```text
FIN-01 sur feat/fin-01-frais-caisse : plan XL en 5 lots.
Attendre relecture coordinateur et visa chef (VEN-02 / VSC-02).
Pas de code avant visa ; jamais de git push.
```
