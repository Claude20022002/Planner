# Session du 2026-12-04 (2) · T5, suite : chemins et questions 22 à 24 · `doc/parcours-applications`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2, tâche T5 du coordinateur |
| Chantier | documentation du plan (aucun code) |
| Dossier de travail | `..\doc-parcours-applications` (depuis un autre dossier de travail) |
| PR | #332, déjà ouverte ; la branche était à jour avec l'origine en début de session |
| Dernier commit | `22eb506e` (avant cette fiche) |

## Objectif de la session

Finir T5 d'après le prompt de reprise de la [première fiche](2026-12-04-doc-parcours-applications.md) : corriger le chemin des commandes du chef, traiter la relecture du coordinateur si elle était arrivée, faire trancher les questions 22 à 24.

## Fait

| Lot | Commit | Ce qui a bougé |
|---|---|---|
| 1 | `25a1c301` | Première fiche : chemin `..\doc-parcours-applications` (et non `..\travaux-planner\…`) dans le tableau, les commandes et le prompt de reprise ; la commande `gh pr create` retirée (PR #332 déjà ouverte). Même correction dans le rapport de 14 h 06 (hors dépôt) |
| 2 | `22eb506e` | Réponses 22 à 24 : § 7 du document (questions et réponses, état « 16 à 24 ») ; EDT (calendrier de l'année) ; GRP (« Dans l'offre : non classé ») ; VEN-01 (point 3.3, GRP hors registre, nouveau point 4 « Écarts à corriger ») ; README (ligne GRP) |

Relecture du coordinateur : **pas arrivée**. Dans `..\boites\claude-2\`, le dernier message date de 12 h 35 ; `decisions.md` sur `doc/coordination-2026-12-02` (`cab322b8`) ne tranche pas 22 à 24. Les commentaires de la PR #332 n'ont pas pu être lus : `gh` n'est pas installé sur ce poste.

## Vérifié

- Aucun code : pas de test à lancer.
- Liens relatifs des 5 fichiers du lot 2 : aucun lien cassé (un faux positif du script, un nom de fichier à espaces, vérifié à la main).
- Longueurs : README 222 lignes, document 171, VEN 96 ; tous sous 300.
- Ni `docs/plan/suivi.md` ni `docs/plan/decisions.md` touchés.
- Vérifié dans le code avant d'écrire la réponse 22 : il n'y a pas de table `Calendrier` ; le calendrier de l'année, c'est `Evenement` (`backend/models/Evenement.js`, champ `bloque_affectations`) et la route `calendrier` ; `AnneeUniversitaire` et `Periode` sont déjà à ADM.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 22 | Calendrier de l'année : socle (§ 3, étape 3) ou EDT ? | chef (outil de questions) : `Evenement` reste à EDT ; VEN-01 garde le calendrier allumé quand Planification est éteinte | tranchée |
| 23 | GRP, classé nulle part | chef : « non classé », hors registre, jusqu'à l'étape 7 | tranchée |
| 24 | QJE-17 (point 4) et UIX-09 (question 2) anticipent VEN-01 | chef : écart noté dans le plan de VEN-01 ; les deux conceptions sont corrigées avec celle de VEN-01, pas avant | tranchée |

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) : inchangé depuis la première fiche ; T5 finie, en attente de relecture.
- Pour `decisions.md` (le coordinateur l'inscrit) : réponses 22 à 24 du chef, 4 déc., en plus de 16 à 21.

## Reste à faire, dans l'ordre

1. Le coordinateur relit la branche (skill `relecture-branche`) et reporte l'état et les réponses 16 à 24.
2. Le chef pousse la branche : la PR #332 se met à jour.
3. Plus tard : conception de VEN-01 (cinq points du § 3 et écarts du § 4 de son plan), puis les corrections de QJE-17 et UIX-09.

## Commandes pour le chef de projet

```powershell
git -C "..\doc-parcours-applications" push origin doc/parcours-applications
# PR #332 déjà ouverte : le push la met à jour.
```

## Prompt de reprise

```text
Tu reprends la tâche T5 (documentation, aucun code) sur la branche doc/parcours-applications,
dans le dossier ..\doc-parcours-applications (PR #332, déjà ouverte).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/parcours-et-applications.md (validé le 4 déc.,
réponses 1 à 24 au § 7), les fiches docs/sessions/2026-12-04-doc-parcours-applications.md et
-2.md, puis ta boîte ..\boites\claude-2\ (messages du coordinateur postérieurs à la fiche -2).
Fait : document validé, réponses 1 à 24 inscrites ; Planification, RES, SUI ; actions par rôle ;
table du README ; plan de VEN-01 avec ses écarts (QJE-17, UIX-09) ; chemins des commandes corrigés.
Reste : traiter la relecture du coordinateur quand elle arrive ; rien d'autre dans T5.
Périmètre : docs/plan/parcours-et-applications.md, docs/plan/README.md, docs/plan/modules/*.md,
une fiche docs/sessions/ et un rapport dans ..\boites\claude-2\sortie\. Ni suivi.md ni decisions.md ;
300 lignes au plus ; git add <fichiers> ; un commit par lot, sans ligne de co-auteur ; jamais de git push.
```
