# Session du 2026-11-30 · DOC-01 · `feat/doc-01-certificats`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | DOC (hors chantier : conception seule, exception du chef) |
| Dossier de travail | `..\travaux-planner\doc-01-certificats` |
| Dernier commit | *(après commit)* |

## Objectif de la session

Plan de conception DOC-01 après les corrections RHP-01 validées par le coordinateur.

## Plan

[docs/conception/documents/doc-01-certificats.md](../conception/documents/doc-01-certificats.md) — en attente de relecture coordinateur puis visa du chef.

## Fait

- Lecture : module DOC, absence totale de code documents, `ConfigurationEtablissement`, PDF EDT / QR existants, `Users`/`Etudiant`, VSC-08 « relevés avec DOC-01 », décisions étape 3 / D-11 / parité.
- Plan produit : 19 questions (dont dépendance VSC-02 à lever, empreinte, route publique minimale, relevé enveloppe).
- Ligne d'état DOC-01 dans le fichier du module.

## Vérifié

Conception seule.

## Questions

§ 3 du plan (bloquantes 1–4, 6–8, 10, 12, 14).

## État laissé

- DOC-01 → conception (plan écrit, visa)
- Suite mission : INS-01 après relecture DOC-01

## Reste à faire, dans l'ordre

1. Relecture coordinateur.
2. Visa du chef.
3. Code après visa ; puis INS-01.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\doc-01-certificats" push -u origin feat/doc-01-certificats
gh pr create --base main --head feat/doc-01-certificats --title "DOC-01 : plan des certificats et attestations vérifiables" --fill
```

## Prompt de reprise

```text
Tu reprends DOC-01 sur feat/doc-01-certificats,
dossier ..\travaux-planner\doc-01-certificats.
Plan écrit : docs/conception/documents/doc-01-certificats.md.
Reste : relecture coordinateur, visa chef, puis code ; ensuite INS-01.
Pas de code avant visa ; suivi.md non modifié ; jamais de git push.
```
