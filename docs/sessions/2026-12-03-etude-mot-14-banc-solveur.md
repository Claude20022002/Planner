# Session du 2026-12-02 et du 2026-12-03 · MOT-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT, hors chantier (demande directe du chef, 2 déc. ; programme v2 du 3 déc.) |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |

## Objectif de la session

Tour des travaux des agents, puis programme du chef sur le solveur : audit, banc, étude des solveurs, amélioration. Priorités du 3 déc. : **le solveur d'abord**, le **supérieur privé** d'abord ; assistant et interface mis de côté.

## Fait

- Contrat v1.1, schémas, tâches, mission d'équipe ; image du solveur reconstruite (`main` `dd5401c8`) ; image corrigée (`17f16d79`).
- **Audit** (`docs/SOLVER_AUDIT.md`) : défaut critique C1 (score dépendant de l'ordre, calculs arrêtés à plusieurs campus), **corrigé** sur `fix/mot-14-score-stable` (poussée, **PR à ouvrir**).
- Lots de Codex importés, tests relancés : générateur, vérificateur, oracles, données de terrain, supérieur privé simulé (`67fe551e`). Tableau de bord de l'agent de Cursor intégré (21 tests).
- Exécuteur, adaptateur du solveur, pilote de calibration (48 calculs, poste), protocole **en brouillon** (non gelé), `docs/REFERENCE_SOLVERS_STUDY.md`, skill `optimisation-emploi-du-temps`.
- Prototype `bench/proto/feasible_first.py` (premier planning valide, preuve d'infaisabilité) ; instances universitaires réelles `bench/public/cbctt.py` (impaires : développement ; **paires scellées**).
- Serveur partagé : banc préparé dans `~/planner-bench`, essai court passé, **pilote lancé le 3 déc. à 5 h 35**, voisins inchangés.

## Vérifié

- Vérificateur contre score natif du solveur corrigé : 100 puis 60 cas sans écart. Sans correctif : 14 arrêts sur 22 à deux campus ; avec : 0.
- `pytest` : générateur, champ et vérificateur 56 ; adaptateurs 43 (avec `--basetemp`) ; sous Linux 43 (avant CX-07). Java : 60 tests, deux nouveaux qui échouent sans le correctif.
- Départs (développement, poste chargé) : voir `docs/REFERENCE_SOLVERS_STUDY.md`, § 1. **Rien de cela n'est un verdict.**

## Limites à ne pas oublier

- 94 % des paramètres du supérieur privé sont **supposés** (aucune maquette complète publiée trouvée) : tirés dans des plages, à publier comme hypothèses.
- Mesures du poste bruitées (jusqu'à dix fois) ; le serveur partagé est au repos (charge 0,2 % au départ).
- Prototype de départ : un campus, aucune contrainte déclarée ; échoue sur S5 (2 fils) et S6.
- Deux articles lus en partie (dit dans l'étude) ; trois à lire.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | OR-Tools (Java) dans une branche d'essai mesurée, sans fusion | « d'accord » (chef, 3 déc.) | à faire, après le noyau |
| 2 | COU-12 et COU-02 | après le solveur (chef) | plans corrigés par l'agent de Cursor, à relire |
| 3 | Commandes du serveur | le chef autorise l'agent à les lancer (3 déc.) | sans `sudo`, sans toucher n8n |
| 4 | Messages Telegram | jeton dans `backend/.env` (`TELEGRAM_TOKEN`), jamais affiché | **aucun message reçu par le bot** : le chef écrit au bot, puis l'agent pose `notify.env` |

## État laissé

- MOT-14 → en cours : phases 0 et 1 faites, 4 ouverte ; protocole non gelé. Codex sur CX-09 (noyau Java) puis CX-08 (SCIP).

## Reste à faire, dans l'ordre

1. Serveur : fin du pilote, rapatrier `resultats-pilot.tar.gz`, mesurer le bruit, comparer au poste.
2. Codex : relire CX-09 (contrôle du delta d'abord), importer, rejouer sur le serveur ; puis CX-08.
3. Portefeuille des deux départs (règle de choix), essayé sur graines neuves et sur le supérieur privé (trois tailles, trois tensions, tirages des plages).
4. Branche d'essai OR-Tools Java (image non Alpine), preuve et explication d'infaisabilité.
5. Arrêt selon le progrès et la taille, voisinages, LNS ; puis catalogue du supérieur privé, protocole étendu, gel, campagnes.
6. Hors solveur : ADM-11 (0098 visée, à envoyer à Codex), image de J1 (session Claude), COU-12 et COU-02, CU-02.

## Prompt de reprise

Dans la fiche de coordination du même jour.
