# Session du 2026-12-04 · T5 (fichiers de module et VEN-01) · `doc/parcours-applications`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2, tâche T5 du coordinateur |
| Chantier | documentation du plan (aucun code) |
| Dossier de travail | `..\travaux-planner\doc-parcours-applications` |
| Dernier commit | `d4e975ce` (avant cette fiche) |

## Objectif de la session

Tâche T5 du coordinateur (consigne du 4 déc., 12 h 35) : reporter dans le plan le document [parcours et applications](../plan/parcours-et-applications.md), version 3 (`5a88e1e5`), validé par le chef le 4 déc. avec les propositions des questions 1 à 15. Tâches A et D du § 8 du document.

## Plan

La consigne T5 et le § 8 du document. Avant d'écrire, six questions posées au chef (outil de questions), reprises du rapport de 13 h ; une septième est née de sa réponse sur les jeux. Une question du rapport (salles et campus) était déjà tranchée par la décision des applications, prise après celle de 11 h : elle n'a pas été reposée.

## Fait

| Lot | Commit | Ce qui a bougé |
|---|---|---|
| 1 | `346ccf01` | Document : état « validé par le chef le 4 déc. », réponse sous chaque question 1 à 15, questions 16 à 21 et leurs réponses, note sur salles et campus ; « lancer un jeu en classe » devient « lancer un quiz en direct en classe » ; ligne JEU au § 5 |
| 2 | `28e767e4` | EDT devient **Planification** (Enseignements et MOT rattachés, tables et routes à jour, EDT-07 sortie) ; nouveaux `RES-ressources.md` (EDT-07, STK-01, RES-01, RES-02) et `SUI-suivi.md` (SUI-01), avec l'origine de chaque table et fonction ; STK réduit à un renvoi ; renvois dans RHP, VSC, ADM (`Enseignant`, `CompetenceEnseignant`) et MOT ; quatre modules candidats dans SER |
| 3 | `a962b864` | Section « Actions par rôle », recopiée du § 5, dans les 15 fichiers des modules vendus (VSC en porte deux) ; JEU vendu ; QUI et COU gratuits ; BIB partagée vendue ; IAG-01 « clé d'API de l'enseignant », à concevoir |
| 4 | `87bd18fd` | `docs/plan/README.md` : table des modules (Planification, RES, SUI, STK dans RES, candidats dans SER) avec une colonne « Dans l'offre (4 déc.) », paragraphe sur le découpage |
| 5 | `d4e975ce` | `VEN-vente-modules.md` : plan de VEN-01 (socle, actions gratuites, 19 entrées du registre et leurs dépendances, ce qui reste hors registre, cinq points à trancher à la conception), critères de « terminé » complétés ; aucun prix |

## Vérifié

- Aucun code : pas de test à lancer.
- Liens relatifs des 25 fichiers modifiés depuis `5a88e1e5` : 0 lien cassé (script local).
- Longueurs : le plus long des fichiers touchés fait 222 lignes (`docs/plan/README.md`) ; tous sous 300.
- Ni `docs/plan/suivi.md` ni `docs/plan/decisions.md` n'ont été touchés.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 16 | Quiz et Jeux dans le registre | chef : les jeux que Planner crée sont payants ; quiz et sondages gratuits, l'enseignant peut se servir de son propre agent et de sa clé d'API. Confirmé : JEU est un module vendu, utilisable seul ; le quiz en direct reste gratuit | tranchée |
| 17 | Clé d'API de l'enseignant | IAG-01 « à concevoir » : clé à lui, chiffrée, jamais lue par l'école ni par Planner, hors quota ; plan au chef (sécurité) | tranchée |
| 18 | Tables des Enseignements | dans Planification ; `Enseignant` et `CompetenceEnseignant` dans Personnes (ADM) | tranchée |
| 19 | Fonctions à cheval (COM-04, COM-05, MOB-08, VSC-03, VSC-06) | restent dans leur module, citées par RES et SUI | tranchée |
| 20 | Besoins sans fonction | RES-01, RES-02, SUI-01 « à concevoir », sans étape ni taille | tranchée |
| 21 | SER et modules candidats | étapes gardées ; Restauration, Transport, Internat → SER-01 à 03 ; Santé → VSC-14, après avis juridique | tranchée |
| 22 | `Calendrier` et `Evenement` : le § 3 (étape 3) met le calendrier de l'année dans le socle, mais les tables sont à EDT | proposition : elles restent à EDT, et VEN-01 les garde allumées sans Planification (comme le point 3.3 de son plan) | ouverte, au coordinateur |
| 23 | GRP (groupes et réseaux d'écoles) n'est classé ni au § 4 ni au § 5 | proposition : « non classé » jusqu'à la reprise de GRP (étape 7) | ouverte, au coordinateur |
| 24 | Conceptions qui citent VEN-01 : `qje-17-separer-quiz-jeux.md` (point 4) fait de Quiz un « module vendable », alors que la réponse 16 le rend gratuit ; `uix-09-grille-applications.md` montrera les « modules non achetés » grisés, ce qui suppose la liste des modules vendus (désormais dans VEN) ; `uix-01a-navigation.md` ne fait que renvoyer à VEN-01 | proposition : noter l'écart dans QJE-17 et UIX-09 avec la conception de VEN-01, pas avant | ouverte, au coordinateur |

## État laissé

- État pour `suivi.md` (le coordinateur le reporte) : tâches A et D du parcours → faites, sur `doc/parcours-applications` ; VEN-01 → « à faire : conception à écrire » ; fonctions nouvelles **RES-01, RES-02, SUI-01, IAG-01 → à concevoir** ; EDT-07 et STK-01 décrites dans RES (numéros inchangés).
- Décisions à inscrire par le coordinateur dans `decisions.md` : réponses 16 à 21 du chef (4 déc., tâche T5).

## Reste à faire, dans l'ordre

1. Le coordinateur relit la branche (skill `relecture-branche`) et reporte l'état et les réponses 16 à 21.
2. Le chef pousse la branche et ouvre la PR.
3. Plus tard : conception de VEN-01 d'après son plan (cinq points à trancher), puis les conceptions UIX et QJE qui la citent.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\doc-parcours-applications" push origin doc/parcours-applications
gh pr create --base main --head doc/parcours-applications --title "Parcours et applications : document validé, modules Planification, RES, SUI, plan de VEN-01" --fill
```

## Prompt de reprise

```text
Tu reprends la tâche T5 (documentation, aucun code) sur la branche doc/parcours-applications,
dans le dossier ..\travaux-planner\doc-parcours-applications.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/parcours-et-applications.md (validé le 4 déc.,
réponses 1 à 21 au § 7) et cette fiche (docs/sessions/2026-12-04-doc-parcours-applications.md).
Fait : document validé et réponses inscrites ; EDT devient Planification ; RES et SUI créés ;
STK renvoie à RES ; actions par rôle dans les modules vendus ; table des modules du README ;
plan de VEN-01 dans VEN-vente-modules.md (5 commits, 346ccf01 à d4e975ce, plus cette fiche).
Reste : relecture par le coordinateur ; questions 22 à 24 de la fiche ; conception de VEN-01 plus tard.
Règles : périmètre docs/plan/parcours-et-applications.md, docs/plan/README.md, docs/plan/modules/*.md,
cette fiche et un rapport dans ..\boites\claude-2\sortie\ ; ni suivi.md ni decisions.md ;
300 lignes au plus ; git add <fichiers> ; commits sans ligne de co-auteur ; jamais de git push.
```
