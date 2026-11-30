# Session du 2026-11-30 · RHP-01 · `feat/rhp-01-releve-vacataires`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | RHP (hors chantier : conception seule, exception du chef) |
| Dossier de travail | `..\travaux-planner\rhp-01-releve-vacataires` |
| Dernier commit | *(à remplir après commit)* |

## Objectif de la session

Écrire le plan de conception de RHP-01 (relevé mensuel des heures des vacataires), aucun code.

## Plan

[docs/conception/personnel/rhp-01-releve-vacataires.md](../conception/personnel/rhp-01-releve-vacataires.md) — en attente de relecture coordinateur puis visa du chef.

## Fait

- Lecture du code : `VisaSeance`, `visaSeances.js`, `suivi.js` (export), `Enseignant.statut`, `serviceRoutes`, M-1 ; notes MOB-08 sur la branche sœur.
- Plan produit avec 20 questions (propositions), schéma proposé, EP-18, études.
- Ligne d'état RHP-01 dans le fichier du module.

## Vérifié

Aucun test de code (conception seule). Plan relu localement contre le critère du module et les décisions du 11 oct. / 17 nov. / 28 nov.

## Questions

Les 20 questions du plan § 3, pour le chef (dont bloquantes 1, 2, 3, 4, 6, 7, 8, 9, 13, 15, 18).

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : RHP-01 → conception (plan écrit, visa chef)
- Chantier RHP : hors chantier ; suite mission : DOC-01 après relecture de ce plan

## Reste à faire, dans l'ordre

1. Relecture coordinateur du plan.
2. Visa du chef (réponses § 3).
3. Réservation migration ; code après visa.
4. Puis DOC-01 (même mission étape 3).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\rhp-01-releve-vacataires" push -u origin feat/rhp-01-releve-vacataires
gh pr create --base main --head feat/rhp-01-releve-vacataires --title "RHP-01 : plan du relevé mensuel des vacataires" --fill
```

## Prompt de reprise

```text
Tu reprends RHP-01 (relevé vacataires) du chantier RHP, sur la branche feat/rhp-01-releve-vacataires,
dans le dossier ..\travaux-planner\rhp-01-releve-vacataires.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/personnel/rhp-01-releve-vacataires.md et cette fiche.
Fait : plan écrit, 20 questions, aucun code.
Reste : attendre relecture coordinateur et visa chef ; puis code selon le plan validé ; ensuite DOC-01.
Questions en attente : § 3 du plan (bloquantes 1, 2, 3, 4, 6, 7, 8, 9, 13, 15, 18).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
