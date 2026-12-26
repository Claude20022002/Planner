# Mission · MOB-16 lots 5a et 5b, MOB-23 lot 4 · Devoirs et projets de l'enseignant

| | |
|---|---|
| État | ouverte |
| Agent | Claude (Cursor), session neuve |
| Modèle recommandé | Opus : écrans d'écriture sur des copies et des notes d'étudiants, deux plans à réunir |
| Attribuée le | 2026-12-25, par la coordination de Cursor ; accord du chef : cap du 25 déc. 10 h 25, échéance du jour (vers 10 h 50) |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D · feuille de route [mob-cap-finir-application.md](mob-cap-finir-application.md), lot L4 |
| Fonction | donner un devoir fichier, voir qui a rendu, noter et commenter (rendu papier compris) ; créer un projet de filière dans sa portée et voir ses livrables · taille L |
| Branche | `feat/mob-16-5-devoirs-projets`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\mob-16-5-devoirs-projets` |
| Plan de conception | [mob-16-prof-mobile.md](../../conception/application/mob-16-prof-mobile.md) (visé le 18 déc.), § 5, lots 5a et 5b ; MOB-23, § 4.4, lot 4 · **avenant à écrire** qui réunit les deux et dit ce qui reste derrière l'interrupteur des devoirs · visé par la coordination de Cursor |

## Critère de « terminé »

Les premières recettes des lots 5a et 5b du § 5 de MOB-16 : créer le devoir, joindre l'énoncé, le publier au groupe ; ouvrir une copie, noter sur 20 avec un commentaire, noter un rendu papier sans fichier. Plus : créer un projet de filière dans sa portée et voir ses livrables (MOB-23 lot 4). L'effet de « Publier la note » est annoncé avant validation (MOB-16, réponse 4). Tests Jest ; captures à 320 dp et à 200 %.

## Périmètre d'écriture

L'agent peut modifier :

- `mobile/src/enseignant/devoirs/`, `mobile/src/enseignant/projets/` (créés), `mobile/src/app/classe-enseignant/devoir/` ou l'emplacement que l'avenant justifie
- `mobile/src/classes/` : seulement le branchement du devoir dans la fiche de classe, après accord de la mission L2 qui tient ce dossier
- `mobile/src/i18n.js` et `mobile/src/navigation/rubriquesEnseignant.js` : ses seules lignes ; `mobile/__tests__/` : ses fichiers de test
- son avenant, `docs/plan/modules/MOB-application.md` (sa ligne) et sa fiche de session

L'agent ne touche pas :

- `mobile/src/devoir/` et `mobile/src/projets/` (écrans de l'étudiant) en écriture
- `mobile/src/enseignant/service/`, `supports/`, `questions/`, `stages/`, `quiz/` (autres missions)
- `backend/` : s'il manque une route, il s'arrête et le demande
- `shared/fonctions.js` (interrupteurs) : on n'allume rien sans le chef
- `docs/plan/suivi.md`

## Ce qui est déjà décidé

- MOB-16, réponse 3 du chef : les deux interrupteurs des devoirs restent éteints au départ ; le devoir fichier est visé pour le pilote. Le code se fait derrière l'interrupteur.
- MOB-16, réponse 4 : la note sur 20 avec commentaire, avec l'effet actuel du site, annoncé avant validation.
- Rien ne s'écrit hors ligne (réponse 5).

## Questions en attente

À poser dans l'avenant, chacune avec sa proposition.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : MOB-16 lots 5a et 5b et MOB-23 lot 4 (devoirs et projets de l'enseignant sur le téléphone), module MOB.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, ta fiche docs/plan/missions/mob-16-l5-devoirs-projets.md
(branche doc/coordination-cursor-2026-12-24) et la feuille de route docs/plan/missions/mob-cap-finir-application.md.
Crée la branche feat/mob-16-5-devoirs-projets depuis origin/main, dans ..\travaux-planner\mob-16-5-devoirs-projets.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
D'abord l'avenant court (ce qui existe, ce qui manque, fichiers, tests, questions) : commite-le seul et envoie son SHA
à « Coordination Cursor pour Planner » (SendMessage) pour visa. Échéance du chef : l'application se finit aujourd'hui.
Règles : pas de code avant le visa ; mémoire du poste basse : Jest en --runInBand, l'émulateur seulement sous le verrou
de tests (..\travaux-planner\verrou-tests.txt : ajoute ta ligne, supprime-la en rendant) ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ; pas de co-auteur.
Quand tu as fini, dis-le à la coordination : elle relit ta branche, puis pousse.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-25 | mission ouverte | — |
| 2026-12-26 | lot 5a sur `main` (#691) ; 5b et projets repris sur `feat/mob-16-5b-copies-projets`, `353d18ab` relu : `git range-diff` identique hors des conflits prévus, 200 tests ciblés sur la parole de la session, suite complète laissée à la CI | prête pour la PR ; recette R2 à faire |
| 2026-12-26 | correctif `ff40c2a3` sur #698 : un jalon sans livrable demandé le dit, au lieu d'annoncer une panne. Diff lu en entier, `projets-enseignant.test.js` relancé par la coordination (16 sur 16), 204 tests ciblés sur la parole de la session | prête ; fusion si la CI de cette version est verte |
