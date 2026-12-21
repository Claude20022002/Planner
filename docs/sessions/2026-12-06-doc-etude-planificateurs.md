# Session du 2026-12-06 · coordination pendant l'absence du chef · `doc/etude-planificateurs`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur |
| Chantier | COU, EDT, MOB, STA (relectures et missions) ; MOT (CX-02, E6) |
| Dossier de travail | `..\travaux-planner\etude-planificateurs` |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Le chef est absent. Garder tous les agents occupés en parallèle, vérifier chaque livraison (intégration MySQL sur une base jetable, contre-épreuves) et donner la tâche suivante dès qu'un agent finit.

## Fait

- **COU-05 étape 3** (Codex) : millisecondes UTC des ouvertures corrigées. **#390** ouverte : MySQL 18/18, 24 morsures sur 24.
- **CX-02** (Codex) : délai d'Hypothesis levé pour le seul test génératif. `fix/cx-02-proprietes` poussée (`e119619e`), avance rapide dans la branche du banc à faire par le chef.
- **COU-04** (Codex) :
  - étape 2 (serveur, 0104), avec la cause racine des 14 échecs trouvée : booléens bruts de MySQL (`5353e314`). MySQL 16/16, 10 morsures sur 10. **#392** ouverte, après #390.
  - étape 3 web (`80523774`) relue : unitaires du site 240/240, reprise après coupure correcte, test RTL présent. Poussée sur #392.
- **COU-05 N3 serveur** (Codex, `3147ac93`) : plan § 4 ter visé par le chef (sécurité) et par le coordinateur. Cinq suites MySQL 44/44, 4 morsures en intégration, origine couverte par 5 tests unitaires. **#394** ouverte, après #390.
- **EDT-02 étape 3** (Claude n° 2) relue, puis étape 4 : régression des notifications push (`bulkCreate` saute `afterCreate`) et test RTL demandés (`boites\claude-2\2026-12-06-1024-edt-02-etape-4-relecture.md`, commentaire sur #391).
- **Relectures des PR de l'équipe** :
  - #369 QUA-02 : prête.
  - #372 BIB-11 : à corriger (archive entière gardée en mémoire).
  - #373 STA-03 : à corriger, cinq points ; MySQL 19/19, 14 morsures sur 15.
  - #393 MOB-07 : prête ; tests du mobile 137/137, 10 morsures sur 10 ; un point recommandé sur les redirections.
- **Missions remises à Codex** : CX-02, COU-04 étapes 2 et 3 web, N3 serveur, puis **EDT-03 étape 2** (11 h 06). Sa branche `feat/edt-03-explication-conflits` fusionne la tête de #375 (`9adc1022`, local).
- **Réponses du chef relayées** :
  - MOB-07 validé ;
  - COU-05 Q9 (interrupteur par école entière) ;
  - CX-29 et E6b sur le serveur, seuils gelés, compteur publié « indisponible » ;
  - étude 19 (#389) : Visme écarté, UIX-13 inscrite sans être ouverte ;
  - N3 serveur validé.
- **Fichiers d'état** : `decisions.md` (`8ddf96e3`, `0d7849a0`, `4f8e4bb9`, `49c74de4`) et `suivi.md` (lignes STA-03, EDT-03, COU et MOB, commit de cette fiche).

## Vérifié

Toutes les intégrations ont tourné sur des bases jetables `*_test`, dans le conteneur `hestim_mysql_test_edt02` (port 3317), sans nouveau conteneur (moins de 1 Go de mémoire libre). Les bases ont été retirées en fin de script. Les contre-épreuves sont faites une ligne à la fois, avec le fichier restauré par `git checkout`, et l'arbre est propre après chaque série. Les scripts se trouvent dans le dossier temporaire de la session (non versionné).

Pris sur parole : les tests unitaires du serveur annoncés par les agents, ESLint, et les 9 tests Playwright de COU-04 web.

Leçon : la base de STA-03 se monte en plus de 30 s sur ce poste. Lancer Jest avec `--testTimeout=180000`, sinon tous les tests tombent dans `beforeAll`.

## État des fonctions

| Fonction | État |
|---|---|
| COU-05 étape 3 | #390 prête (0102 au chef) |
| COU-04 | #392 prête pour le serveur et le web (0104 au chef) ; restent le mobile, « Mes classes » et le contact de recours |
| COU-05 N3 | serveur : #394 prête ; mobile : agent de Cursor, relance vers 23 h |
| EDT-03 | étape 2 chez Codex |
| EDT-02 | #391 : étape 4 à corriger (Claude n° 2) |
| STA-03 | #373 à corriger (Alexis) |
| BIB-11 | #372 à corriger (Alexis) |
| MOB-07 | #393 prête, après #366 |
| CX-02 | prête, avance rapide par le chef |

## À suivre

1. **EDT-03 étape 2** : Codex est bloqué jusqu'au 10 déc. (limite d'usage) ; mission passée à Claude n° 2, après EDT-02 (`boites\claude-2\2026-12-06-1500-…`). Relire sa branche `feat/edt-03-explication-conflits`, intégration MySQL et contre-épreuves.
2. Les corrections de Claude n° 2 (EDT-02 étape 4) : relancer les suites plusieurs fois, un échec intermittent a été signalé.
3. Les corrections d'Alexis (#372, #373), puis la relecture de sécurité de BIB-11 et la migration 0103 au chef.
4. **N3 mobile passé à Whissy** (décision du chef, 6 déc. ; issue #396, branche `fix/cou-05-n3-reprise` à `d5ceb61a`) : relire sa PR, relancer les tests du mobile et les contre-épreuves. L'agent de Cursor revient après 0 h 40 le 7 déc. : lui donner VIT-28 (avec la section « le problème ») si #368 est fusionnée, sinon le lot d d'ADM-01 après le lot b.
5. **ADM-01 (#395)** : **visé par le chef** (`832c8e72`). Migration 0106, lots répartis (`missions/adm-01.md`), lot a remis à la session d'ADM-01. À suivre : c1 à Codex après EDT-03 étape 2 et le lot a ; d à l'agent de Cursor après b ; c2 et c3 attendent leurs fusions. UIX-14 et EDT-10 sont inscrites.
6. **Vitrine** : comparaison faite, réponses du chef reçues : **VIT-30** (P1, P2, P4, P6, P8 ; page renommée « Planification ») remise à Whissy par issue (`missions/vit-30.md`) ; plan court à valider par le coordinateur. VIT-28 reçoit une section « le problème » (à dire à l'agent de Cursor quand il reprend VIT-28).
7. **EDT-09** (#381, RLufwa) : complément posté le 6 déc. (droits d'ADM-01 et portée, EDT-10, raisons d'EDT-03, nom `studio` déjà pris, collisions). La relecture du 5 déc. tient toujours ; attendre le plan corrigé, puis le relire avant le visa du chef (taille L).
8. RLufwa (#381, #382) est silencieux depuis le 5 déc. à 20 h 47 : relancer. Whissy : #389 à renuméroter (19) et nettoyer.

## Questions pour le chef

1. **Contact de recours** affiché par l'avis de publication des questions de classe (COU-04) : quel contact, et dans quel réglage de l'école ? Proposition : un champ du réglage de l'école, vide par défaut, et l'avis renvoie alors au secrétariat sans nom.
2. **Une autre session a commité sur cette branche** (`09005cd6`, « Rôles de Planner », 6 déc. vers 11 h 05). Si ce n'est pas toi qui l'as lancée, le dire.

## Commandes pour le chef

Pousser cette branche de coordination (le coordinateur peut le faire) :

```powershell
git -C "..\travaux-planner\etude-planificateurs" push origin doc/etude-planificateurs
```

Fusions, une PR à la fois, CI verte (ordre complet dans la fiche du 5 déc. et dans `suivi.md`) :
- #345, puis #376, #368, #377, #229, #265 ;
- #367, #371, #375, #380 ;
- #370, #374 ;
- #385, #386, #387, puis #390 (0102), #392 (0104), #394 ;
- #388 après #345 ; #384 ; #369 ;
- #389 après #345 et #376 (conflit README : garder toutes les lignes) ;
- #393 après #366.

Conflits attendus : `frontend/src/i18n/index.js` et `frontend/src/services/api.js` (#392, #373, #391), garder toutes les lignes.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, fin-de-session).
Le chef est absent : garde les agents occupés, vérifie chaque livraison (MySQL sur une base
jetable *_test dans hestim_mysql_test_edt02, port 3317, Jest avec --testTimeout=180000,
contre-épreuves une ligne à la fois), donne la tâche suivante dès qu'un agent finit.
Lis docs/sessions/2026-12-06-doc-etude-planificateurs.md (branche doc/etude-planificateurs),
puis les boîtes ..\travaux-planner\boites\{codex,cursor,claude-2}.
En cours : Codex sur EDT-03 étape 2 (dossier ..\travaux-planner\edt-03-explication,
bundle attendu refs/codex/edt-03-etape-2) ; Claude n° 2 corrige EDT-02 étape 4 (#391) ;
Alexis corrige #372 et #373 ; agent de Cursor à relancer vers 23 h (N3 mobile).
À faire ensuite : ADM-01 (#395) selon la réponse du chef, comparaison de la vitrine avec usenos.org,
relecture d'EDT-09 (points 5 à 7 de « À suivre »).
Tu peux pousser tes branches et celles que tu relèves, jamais main ni --force ; la fusion
reste au chef. envoyer.ps1 depuis PowerShell 7, message par -Fichier, -Dossier relatif.
gh : chemin complet (decisions.md). Rien publié en ligne ; jamais Claude en co-auteur.
```
