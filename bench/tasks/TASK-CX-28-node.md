# CX-28 : E5, Planner dit quel moteur a calculé

Plan validé par le chef le 4 déc. : `docs/conception/moteur-planification/mot-14-integration-noyau.md` (dossier `..\mot-14-integration-noyau`), § 3 (question 3), § 5, § 6, § 8 (E5), § 9. E4 (CX-27) est recettée par le coordinateur : `mvn test` 97/97, image construite. Elle est poussée sur `feat/mot-14-moteur` (`89c08bb5`), sa PR est à ouvrir.

Branche **`feat/mot-14-node`**, depuis `origin/feat/mot-14-moteur` (`89c08bb5`), dossier `..\travaux-planner\mot-14-node`. Livraison par bundle vers `refs/codex/cx-28`.

Étude suivie (consigne du chef du 5 déc.) : `docs/etude-marche/16-planificateurs-nos-prime-qb365.md`, P-90 (raisons de refus fixes) et l'étude 14 (« expliquer chaque refus »). Au rapport, en deux phrases : ce que notre rapport de génération dit de plus que Prime Timetable ou nOS.

## Ce qui change

1. **Le repère existant ne change pas** (décision du coordinateur du 5 déc., 16 h 10) : `config.moteur: "timefold"` (`generation.js:130`) marque une session de génération automatique ; le frontend la cherche ainsi (`useSuiviGeneration.js:57`) et des sessions en base le portent déjà. Le plan (§ 6) disait « `config.moteur` porte le moteur utilisé » : c'est remplacé par un champ **nouveau**, `config.calcul = { demande, utilise, raisonRelais }`, recopié du champ `moteur` de la réponse du service (E4). Une réponse sans ce champ (ancien service) donne `{ demande: "timefold", utilise: "timefold" }`.
2. `generation.js` : libellés sans « Timefold » en dur (l. 58 et 124 : « Génération automatique … » ou équivalent, en français comme aujourd'hui). `solveurClient.js` : le commentaire de rôle dit « service de calcul ».
3. `rapport.js` : le rapport dit quel moteur a calculé, et, en cas de relais, pourquoi, en une phrase simple pour l'administration (exemple : « Le calcul a été repris par le moteur de secours : … »). Les **fautes héritées** (E4 : `fautesHeritees`) sont listées à part, avec les mêmes raisons lisibles que le reste du rapport ; un **planning partiel** (`partiel`, `leconsNonPlacees`) se comporte **comme aujourd'hui** (question 3 : brouillon, séances non placées listées, rien de publié sans un geste de l'administration).
4. Frontend, le strict nécessaire : `RapportGeneration.jsx` affiche la phrase du moteur et du relais ; l'intro de la génération dans `frontend/src/i18n/fr.js` et `en.js` (clé de la ligne 304) dit « Le service de calcul » au lieu de « Le service Timefold ». Rien d'autre dans le frontend.
5. Une école sans réglage (`SOLVER_MOTEUR` absent) se comporte **exactement** comme aujourd'hui, au texte près des libellés.

## Épreuves (§ 8, E5)

- Tests unitaires de `rapport.js` : moteur utilisé, relais avec raison, fautes héritées, partiel ; un test par cas, qui échoue sur le code d'avant.
- `backend/tests/integration/generation.test.js` et `generationContraintes.test.js` **avec chaque moteur** (paramétrés par `SOLVER_MOTEUR`, ou une variable d'environnement du test) : tu ne peux lancer ni MySQL ni le service ; écris-les, lance ce qui tourne sans base (unitaires, lint), et donne au rapport la commande exacte. Le coordinateur les lance avec MySQL et l'image du solveur de chaque moteur.
- Lint du backend et du frontend sur les fichiers touchés ; tests unitaires du frontend ; fichiers sous 300 lignes, commentaire de rôle en tête, noms en français.

## Hors périmètre

`solver/` (E4, fini), `bench/` (lecture seule), le reste du frontend, toute migration (aucune : `config` est un JSON existant), `docker-compose.yml`, `docs/plan/suivi.md`, `decisions.md`. Graines 301 à 303 et ITC-2007 paires : scellées.

## Rapport

Dans `..\boites\codex\sortie\` : commits, bundle et SHA-256, tests lancés et non lancés, commandes exactes pour les intégrations avec chaque moteur, les deux phrases sur l'étude, fiche de session sur la branche. Pas de `git push`, pas de ligne de co-auteur Claude. Point d'arrêt : une école sans réglage qui ne se comporte plus comme avant.
