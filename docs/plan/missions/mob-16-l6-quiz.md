# Mission · MOB-16 lot 6, MOB-23 lot 5 · Quiz et formulaires de l'enseignant

| | |
|---|---|
| État | ouverte |
| Agent | Claude (Cursor), session neuve |
| Modèle recommandé | Opus : écrans d'écriture sur des copies et des notes d'étudiants, deux plans à réunir |
| Attribuée le | 2026-12-25, par la coordination de Cursor ; accord du chef : cap du 25 déc. 10 h 25, échéance du jour (vers 10 h 50) |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D · feuille de route [mob-cap-finir-application.md](mob-cap-finir-application.md), lot L5 |
| Fonction | lancer une passation déjà préparée et lire ses résultats de synthèse ; créer un QCM à la main, générer un brouillon par l'IA depuis un support et le relire ; formulaire à un groupe avec ses statistiques · taille L |
| Branche | `feat/mob-16-6-quiz`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\mob-16-6-quiz` |
| Plan de conception | [mob-16-prof-mobile.md](../../conception/application/mob-16-prof-mobile.md) (visé le 18 déc.), § 5, lot 6 ; MOB-23, § 4.4, lot 5 · **avenant à écrire** qui réunit les deux et tient compte du direct déjà sur main (MOB-23 lot 1, `mobile/src/direct/`) · visé par la coordination de Cursor, ou par le chef si l'IA envoie un support à un service tiers |

## Critère de « terminé »

Les premières recettes du lot 6 de MOB-16 : ouvrir une passation existante comme sur le site, puis consulter ses résultats de synthèse. Plus, pour MOB-23 lot 5 : créer un QCM à la main ; générer un brouillon par l'IA depuis un support du cours (`/api/studio-quiz/ia/generations`), le relire et le corriger ; envoyer un formulaire à un groupe et lire ses statistiques. L'éditeur complet, le pilotage du direct, la projection et la correction détaillée restent au site (MOB-16, réponse 6). Tests Jest ; captures à 320 dp et à 200 %.

## Périmètre d'écriture

L'agent peut modifier :

- `mobile/src/enseignant/quiz/`, `mobile/src/enseignant/formulaires/` (créés), `mobile/src/app/classe-enseignant/quiz/` ou l'emplacement que l'avenant justifie
- `mobile/src/i18n.js` et `mobile/src/navigation/rubriquesEnseignant.js` : ses seules lignes ; `mobile/__tests__/` : ses fichiers de test
- son avenant, `docs/plan/modules/MOB-application.md` (sa ligne) et sa fiche de session

L'agent ne touche pas :

- `mobile/src/direct/`, `mobile/src/quiz/` et `mobile/src/formulaire/` en écriture (on y lit les fonctions communes, on ne les change pas sans le demander)
- `mobile/src/classes/` (mission L2) ; `mobile/src/enseignant/devoirs/` (mission L4)
- `backend/` : s'il manque une route, il s'arrête et le demande
- `shared/fonctions.js` (interrupteurs) : on n'allume rien sans le chef
- `docs/plan/suivi.md`

## Ce qui est déjà décidé

- MOB-16, réponse 6 du chef : sur le téléphone, on lance une passation préparée et on lit la synthèse ; l'éditeur, le pilotage du direct, la projection, la saisie papier et la correction détaillée restent au site.
- La génération par l'IA passe par la route existante du serveur ; le téléphone n'appelle aucun service tiers lui-même (EP-13).
- La clé d'IA personnelle (MOB-23 lot 8) est hors du périmètre (chef, 25 déc.).

## Questions en attente

À poser dans l'avenant, chacune avec sa proposition.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : MOB-16 lot 6 et MOB-23 lot 5 (quiz et formulaires de l'enseignant sur le téléphone), module MOB.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, ta fiche docs/plan/missions/mob-16-l6-quiz.md
(branche doc/coordination-cursor-2026-12-24) et la feuille de route docs/plan/missions/mob-cap-finir-application.md.
Crée la branche feat/mob-16-6-quiz depuis origin/main, dans ..\travaux-planner\mob-16-6-quiz.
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
