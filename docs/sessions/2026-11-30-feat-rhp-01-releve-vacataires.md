# Session du 2026-11-30 · RHP-01 · `feat/rhp-01-releve-vacataires`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | RHP (hors chantier : conception seule, exception du chef) |
| Dossier de travail | `..\travaux-planner\rhp-01-releve-vacataires` |
| Dernier commit | *(après commit des corrections)* |

## Objectif de la session

Écrire le plan de conception de RHP-01, puis appliquer les trois corrections du coordinateur (12 h 40).

## Plan

[docs/conception/personnel/rhp-01-releve-vacataires.md](../conception/personnel/rhp-01-releve-vacataires.md) — **relue par le coordinateur** (30 nov., 12 h 40) : très bon plan ; corrections faites ; **au chef** pour le visa.

## Fait

- Lecture du code : `VisaSeance`, `visaSeances.js`, `suivi.js` (export), `Enseignant.statut`, `serviceRoutes`, M-1 ; notes MOB-08.
- Plan produit (questions, schéma, EP-18, études) ; ligne d'état module.
- Corrections coordinateur : Q9 (pas de fuseau à corriger), Q10 bis (co-enseignement), § 4.3 (`UNIQUE (id_user, mois)`, annulation → brouillon + journal).

## Vérifié

Conception seule. Affirmations sur le code confirmées par le coordinateur (dont l'écart `exportVacataires`).

## Questions

§ 3 du plan pour le chef (bloquantes 1, 2, 3, 4, 6, 7, 8, 9, 10 bis, 13, 15, 18).

## État laissé

- État de la fonction, pour `suivi.md` : RHP-01 → conception (plan corrigé, au chef)
- Suite mission : DOC-01 (consigne du coordinateur)

## Reste à faire, dans l'ordre

1. Visa du chef (réponses § 3) — en parallèle possible avec DOC-01.
2. Réservation migration ; code après visa.
3. DOC-01 immédiatement (autre branche).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\rhp-01-releve-vacataires" push
# PR #313 déjà ouverte
```

## Prompt de reprise

```text
Tu reprends RHP-01 sur feat/rhp-01-releve-vacataires,
dossier ..\travaux-planner\rhp-01-releve-vacataires.
Plan corrigé après relecture coordinateur (Q9, co-enseignement, UNIQUE) : au chef.
Pas de code avant visa. DOC-01 est la suite de la mission étape 3.
```
