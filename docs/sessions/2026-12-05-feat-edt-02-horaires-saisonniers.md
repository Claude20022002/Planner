# Session du 2026-12-05 · EDT-02 · `feat/edt-02-horaires-saisonniers`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | EDT (ouvert le 5 déc.) |
| Dossier de travail | `..\travaux-planner\edt-02-horaires-saisonniers` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; plan : `868d6463` |

## Objectif de la session

La session a repris MOT-16a. L'étape 5 de MOT-16a reste bloquée, car le verdict de MOT-14 n'est pas rendu : vers 21 h, d'après le suivi de `origin/doc/etude-planificateurs`, E6a est « en recette » et E6b attend le gel des critères. Il n'y avait aucun message neuf du coordinateur. Le chef a alors choisi de **commencer EDT-02 dans cette même session**, et non dans une session neuve. C'est un écart avec la consigne du coordinateur de 19 h 40. MOT-16a n'a pas changé : son état reste celui de `…-jeux-publics-6.md`.

EDT-02 : relevé du code, questions au chef, plan de conception (mission `docs/plan/missions/edt-02.md`, sur `origin/doc/etude-planificateurs`).

## Plan

[`docs/conception/emploi-du-temps/edt-02-horaires-saisonniers.md`](../conception/emploi-du-temps/edt-02-horaires-saisonniers.md) : **à valider par le chef** (choix de produit ; 02b aura une migration). Aucun code.

## Fait

- `868d6463` : le plan, commité seul.
- Relevé : le ramadan existe déjà par correspondance de rang (`services/planning/ramadan.js`, `Creneau.variante`), appliqué à la lecture partout, y compris dans la version publiée. Ce qui manque :
  - une porte : les dates estimées d'ADM-11 s'appliquent déjà, sans avis ;
  - un aperçu des conflits que crée la variante (rang sans correspondance, enseignant sur deux régimes) ;
  - un avis aux personnes concernées ;
  - les variantes hiver et été ;
  - le parcours du critère.
- Boîte : le message de 20 h 35 (étape 4a de MOT-16a) est rangé dans `traites\`. Le message de 19 h 40 est rangé aussi, car sa partie EDT-02 est commencée. Rapport au coordinateur dans `sortie\`.

## Vérifié

- `node scripts/verifier-neutre.mjs` : passe.
- Aucun test lancé : aucun code écrit.

## Questions

Posées au chef avec l'outil de questions ; toutes ses réponses suivent les propositions (plan, § 3).

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Découpage | 02a sans migration (ramadan), puis 02b (hiver, été, migration 0103) | chef, oui |
| 2 | Séance sans place | l'assistant propose, l'administration valide ou met « à reprogrammer » | chef, oui |
| 3 | Qui déclare, préavis | l'administration ; avis à la confirmation ; avertissement sous 14 jours | chef, oui |
| 4 | Dates estimées | s'appliquent seulement à la confirmation | chef, oui |
| 5 | Portée | l'établissement seul | chef, oui |
| 6 | Périodes qui se chevauchent | refusé | chef, oui |
| 7 | Dates changées, suppression | retour à « à confirmer », nouvel aperçu, avis à ceux dont une séance change | chef, oui |
| 8 | « À reprogrammer » sans demande de report | demande de report créée par l'administration, circuit R-1 | **coordinateur** |
| 9 | Rang sans correspondance, sans conflit | heures normales, signalée dans l'aperçu | chef, oui |
| 10 | Canal de l'avis | notification dans l'application | chef, oui |
| 11 | Noms des variantes (02b) | liste fixe traduite | chef, oui |
| 12 | Durée de l'aperçu | mesurée et écrite dans la PR, sans seuil supposé | **coordinateur** |
| — | Visa du plan | — | **chef** |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) :
  - EDT-02 → **en cours** : plan commité (`868d6463`), en attente du visa du chef ; pas de migration en 02a ; 0103 sera demandée pour 02b.
  - MOT-16a : inchangé.
- Fichier du module EDT : non modifié, car ce qui existe n'a pas changé. `suivi.md` : non modifié.

## Reste à faire, dans l'ordre

1. Chef : viser le plan ; pousser la branche.
2. Coordinateur : questions 8 et 12.
3. Après le visa : étapes 2 à 4 du plan (serveur, traitement et avis, site et parcours).
4. EDT-02b : plan court, migration 0103 à réserver.
5. MOT-16a : étape 5 quand le verdict de MOT-14 sera rendu.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\edt-02-horaires-saisonniers" push -u origin feat/edt-02-horaires-saisonniers
```

Pas de PR avant le code.

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends EDT-02 (horaires saisonniers, chantier EDT), sur la branche
feat/edt-02-horaires-saisonniers, dans le dossier ..\travaux-planner\edt-02-horaires-saisonniers.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, docs/plan/suivi.md (sur origin/doc/etude-planificateurs),
la mission (git show origin/doc/etude-planificateurs:docs/plan/missions/edt-02.md),
la conception docs/conception/emploi-du-temps/edt-02-horaires-saisonniers.md,
cette fiche (docs/sessions/2026-12-05-feat-edt-02-horaires-saisonniers.md), puis ta boîte ..\boites\claude-2\.
Fait : relevé et plan (868d6463). Le ramadan existe par correspondance de rang (services/planning/ramadan.js).
EDT-02a, sans migration, ajoute : une porte (une période ne s'applique qu'à sa confirmation), un aperçu calculé
dans une transaction annulée (séances changées, sans correspondance, conflits créés, avec une proposition de
l'assistant), le traitement par l'administration, et un avis dans l'application. EDT-02b : hiver et été,
migration 0103 à réserver, plan court à part.
Réponses du chef (5 déc.) : questions 1 à 7 et 9 à 11 du plan, toutes selon les propositions.
En attente : le visa du chef sur le plan ; les questions 8 et 12 au coordinateur.
Reste : après le visa, les étapes 2 à 4 du plan ; ensuite 02b.
Règles : aucun code avant le visa du chef ; questions avant toute supposition ; pas de solver/, et ne fais
grossir ni affectationRules.js ni emploiDuTempsController.js ; tests avec la base MySQL locale ;
commits locaux, sans ligne de co-auteur Claude (décision du chef du 3 déc.) ; jamais de push ;
suivi.md non modifié ; fiche de session en fin de session.
```
