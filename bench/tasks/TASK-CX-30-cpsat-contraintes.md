# CX-30 : CP-SAT apprend les contraintes déclarées (MOT-16a, E3-3)

Décision du coordinateur du 5 déc. (17 h 35, `decisions.md`) : le benchmark public (MOT-16a, plan visé par le chef) compare les moteurs **à règles égales** (étude 17, P-100). Aujourd'hui, l'adaptateur CP-SAT refuse toute contrainte déclarée (`bench/adapters/cpsat/model.py:177`, `bench/adapters/common.py:99`). Il est donc « refusé » sur les **13 instances XHSTT-2014 mesurables** : 12 à cause de `SpreadEvents` (`d_plafond SEANCES`), les autres à cause de `LinkEvents` (`d_ensemble EN_MEME_TEMPS`, dont les leçons d'ombre des événements à plusieurs salles) et de `PreferTimes` souples (`d_plage SOUPLE`). Personne ne retire d'adversaire. CP-SAT doit apprendre ces règles avant l'étape 5 de MOT-16a.

Branche **`etude/mot-14-cpsat-declarees`**, depuis `origin/etude/mot-14-banc-solveur`, dossier `..\travaux-planner\mot-14-cpsat-declarees`. Livraison par bundle vers `refs/codex/cx-30`.

## D'abord : un plan court, puis arrêt

`bench/tasks/CX-30-PLAN.md` (moins de 120 lignes) :
1. Pour `d_plafond` (`SEANCES` et `HEURES`), `d_ensemble` (`EN_MEME_TEMPS`, les autres sens si le contrat en a) et `d_plage` (`DUR` et `SOUPLE`) : la formulation CP-SAT, exactement comme le contrat les compte (`bench/BENCHMARK_CONTRACT.md`, l. 120 à 130, et § des fautes). Toute règle qui ne peut pas être exacte reste refusée, avec sa raison : **jamais d'approximation silencieuse**.
2. Ce qui change dans `common.py` : le refus devient « refus des seules contraintes que l'adaptateur ne sait pas dire ». MILP reste comme aujourd'hui, sauf avis contraire du plan.
3. Les tests : pour chaque règle, une instance fictive où la contrainte change la solution optimale, résolue par CP-SAT puis vérifiée par `bench.verifier` (le vérificateur décide, jamais l'adaptateur) ; un test « refus restant » ; les empreintes et la suite existantes inchangées sans contrainte déclarée.
4. La mesure du coût : taille du modèle et temps sur 3 instances du jeu de développement avec contraintes déclarées, avant et après.

Rapport du plan seul dans ta sortie, **et arrête-toi** : je le valide (le banc, sans migration ni sécurité), puis tu codes sur un second message.

## Hors périmètre

`solver/`, `backend/`, `frontend/`, le noyau, le vérificateur, le contrat (aucune règle nouvelle), `bench/public/` (Claude n° 2 y travaille), toute mesure sur le serveur. Graines 301 à 303 et ITC-2007 paires scellées. `docs/plan/suivi.md` et `decisions.md` jamais.

## Rapport

Dans `..\boites\codex\sortie\` : commits, bundle et SHA-256, fiche de session. Pas de `git push`, pas de ligne de co-auteur Claude.
