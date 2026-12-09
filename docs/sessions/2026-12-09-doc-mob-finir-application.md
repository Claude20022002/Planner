# Session du 2026-12-09 · MOB (finir l'application) · `doc/mob-finir-application`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session du chef |
| Chantier | MOB (bloc D du pilote, et ce qui le suit) |
| Dossier de travail | `..\travaux-planner\mob-finir-application` |
| Dernier commit | `8173cd76` (plan) ; fiche dans le commit suivant |

## Objectif de la session

Le chef a demandé (9 déc. au soir) : « écris le plan pour finir le mobile ». Ses quatre réponses :

1. Le test va de A/B/C à A/B, puis A ou B devient l'application. A = Alexis, B = Whissy, C = le chef. Les utilisateurs décident.
2. L'étudiant et l'enseignant doivent être complets.
3. Une interface par rôle, avec une étude des écrans d'accueil.
4. Relire correctement le plan MOB-02 (#450). Si Alexis ne code pas, on le code.

Premier usage réel : l'application seule dans le fonctionnement de l'école pilote, avec les données d'Odoo, pour trouver les bugs.

## Plan

[docs/conception/application/mob-finir-application.md](../conception/application/mob-finir-application.md) : une feuille de route en huit lots, 19 questions au chef. Non validé.

## Fait

- `8173cd76` : le plan. Il contient :
  - le **socle commun sur `main`** pour les trois versions (question 3) ;
  - le test A/B/C, étendu à deux tâches d'enseignant ;
  - l'étude des rôles ;
  - le pilote avec l'export d'Odoo et l'import ADM-03 ;
  - la relecture de #450 (§ 4.6).
- **Relecture de #450**, verdict « à corriger » :
  1. la règle de lecture de l'enseignant (état réel) contredit la question 25 d'EDT-09, décidée le 7 déc. ; de plus, `edtEnseignant.js` exporte une fonction du nom réservé `seancesDeLEnseignant` ;
  2. `expo-sqlite` et `useSQLCipher` ont été ajoutés sur `feat/mob-08-socle` sans visa (D5) ;
  3. le code et le tableau du § 5 divergent (`monEmploiDuTemps.js`, `DepartureRow.jsx`, `mobile/src/i18n.js`…), et la branche part de `7a2fece2` ;
  4. points mineurs : la route `/hors-ligne` est ignorée, et la double authentification n'est que **possible** pour un enseignant (`mfa.js:22`), pas obligatoire.
- **Alexis a codé** avant le visa (`feat/mob-02-code`, `feat/mob-02-appel`, `feat/mob-08-socle`, `feat/mob-08-ecrans`, `feat/mob-01-essai-telephone`). La proposition (question 17) : garder son code, corriger le plan, rebaser, et ne pas recoder.

## Vérifié

- Faits du plan relus sur `origin/main` `cdbc7b3c` :
  - `regles.js:12` ;
  - les routes de `emploiDuTempsRoutes.js` et de `presenceRoutes.js:50-88` ;
  - `appel.js:109-110` ;
  - `mfa.js:22, 34` ;
  - `monEmploiDuTemps.js:15-17` ;
  - les lignes R2, R9, M11, M12 et N2 du registre 14.
- Les branches d'Alexis ont été comparées à `main` (`git diff --stat`).
- Aucun code ni test : document seul.

## Questions

Les 19 questions du § 3 du plan, toutes au chef. Les plus urgentes :

- 1 et 2 : les lettres, et le travail de Whissy déjà dans C ;
- 3 : le socle commun ;
- 8 : la lecture de l'enseignant ;
- 9 : la dépendance SQLCipher ;
- 11 : la condition avant toute donnée réelle ;
- 17 : le code d'Alexis.

## État laissé

- Pour `suivi.md`, que le coordinateur reporte :
  - plan « Finir l'application mobile », en attente du visa du chef ;
  - un identifiant à donner ;
  - MOB-02 (#450) : relu, à corriger.
- Chantier MOB : rien de fusionné dans cette session.

## Reste à faire, dans l'ordre

1. Visa du chef sur le plan (19 questions).
2. Lot 0 : Alexis corrige #450 selon le § 4.6 ; avenant des lettres au plan C ; protocole étendu à T4 et T5.
3. Lots 1, 2, 5 et 6 en parallèle (§ 4.2).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-finir-application" push -u origin doc/mob-finir-application
gh pr create --base main --head doc/mob-finir-application --title "MOB : plan pour finir l'application mobile" --fill
```

## Prompt de reprise

```text
Tu reprends le plan « Finir l'application mobile » du chantier MOB, sur la branche doc/mob-finir-application,
dans le dossier ..\travaux-planner\mob-finir-application.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-finir-application.md et cette fiche
(docs/sessions/2026-12-09-doc-mob-finir-application.md).
Fait : plan (8 lots, 19 questions) ; relecture de #450 au § 4.6, verdict « à corriger ».
Reste : visa du chef ; lot 0 (correction de #450 par Alexis, avenant des lettres A = Alexis, B = Whissy,
C = chef au plan C, protocole T4 et T5) ; puis lots 1, 2, 5 et 6.
Questions en attente : les 19 du § 3.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ;
aucun co-auteur Claude ni mention d'IA dans les commits.
```
