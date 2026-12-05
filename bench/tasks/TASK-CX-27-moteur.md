# CX-27 : E4, deux moteurs derrière la même API

Plan validé par le chef le 4 déc. : `docs/conception/moteur-planification/mot-14-integration-noyau.md` (branche `etude/mot-14-integration-noyau`, dossier `..\mot-14-integration-noyau`), § 3 (questions 1 et 2), § 4, § 5, § 7, § 8 (E4), § 9, § 10. Lis-le d'abord. E3 (CX-26) est recettée par le coordinateur le 5 déc. : concordance 56/56, 1 176 empreintes, 4 mutants, banc 856/856, `mvn test` 74/74, image construite. Elle est poussée sur `feat/mot-14-traduction` (`20d97e3c`), sa PR est à ouvrir.

Branche **`feat/mot-14-moteur`**, depuis `origin/feat/mot-14-traduction` (`20d97e3c`), dossier `..\travaux-planner\mot-14-moteur`. Livraison par bundle vers `refs/codex/cx-27`. Banc `etude/mot-14-banc-solveur` à `bebbd74e` ou plus, **lecture seule**.

## Ce qui change

1. `solver/…/moteur/Moteur.java` (interface : lancer, état, arrêter ; environ 60 lignes), `MoteurTimefold.java` (le chemin d'aujourd'hui, `SolverManager`, sorti du contrôleur sans changer son comportement ; environ 90), `MoteurNoyau.java` (environ 120 ; une classe de plus si un fichier dépasse 250 lignes).
2. `MoteurNoyau` : `ProblemeRecu` validé, puis `Traduction` (E3), puis le noyau en mémoire, puis la solution relue par les tables de correspondance d'E3 et posée sur l'`EmploiDuTemps`, puis le **contrôle indépendant** : `SolutionManager` de Timefold calcule le score de cette solution. Les `violations` et `leconsEnConflit` de la réponse viennent de là, avec leurs noms d'aujourd'hui. Un niveau dur différent de zéro sur des séances que le noyau a placées est un **échec journalisé**, jamais un planning annoncé (point d'arrêt si tu l'observes sur une entrée valide).
3. Fautes héritées (B1, question 4 du plan) : les fautes **entre épinglées** sont comptées à part et rendues ; le statut « valide » ne porte que sur les séances que le calcul place. Meilleur partiel (B2) : rendu avec le nombre de séances non placées, nommées, **jamais** annoncé valide.
4. **Choix du moteur** : `solver.moteur=${SOLVER_MOTEUR:timefold}` dans `application.properties` ; `docker-compose.yml` passe `SOLVER_MOTEUR` avec le défaut `timefold`. Valeur inconnue : le service refuse de démarrer, avec un message clair. Sans réglage, le service se comporte **exactement** comme aujourd'hui.
5. **Relais** (question 2, réponse du chef) : si le noyau échoue ou refuse le problème, Timefold calcule **une fois**, et la réponse le dit (champ `moteur` : moteur demandé, moteur utilisé, raison du relais). Le contrat existant ne change pas ; le champ s'ajoute.
6. **Arrêt et durée** : mêmes que Timefold aujourd'hui (durée demandée, défaut de `ConfigurationSolveur`, arrêt sans progrès du contrôleur). `DELETE /timetables/{id}` arrête le noyau en cours ; la meilleure solution est publiée à chaque amélioration (l'état lu pendant le calcul la montre). Un fil par calcul ; au plus `solver.calculs-simultanes-max` calculs, le suivant reçoit 429, quel que soit le moteur.
7. **Dans `noyau/`** (décision du coordinateur du 5 déc., 15 h 35) : le noyau ne s'appelle aujourd'hui que par `Noyau.main` et s'arrête par un fichier, impossible dans un service en lecture seule. Permis : **une seule classe publique nouvelle** (par exemple `noyau/Calcul.java`) qui enchaîne exactement ce que fait `main` (construction, recuit `FILTRE`, marge) sur des `Donnees`, avec un arrêt **en mémoire** à la place du fichier, un rappel à chaque meilleure solution, et rend les affectations, les non placées et les fautes héritées ; et le plus petit changement dans `Execution` pour lire cet arrêt en mémoire. Rien d'autre. **Garde** : les 252 empreintes de CX-25 et les 1 176 empreintes d'E3 restent identiques (point d'arrêt sinon).
8. `EmploiDuTempsController.java` reste sous 200 lignes (contrôleur) : il choisit le moteur et délègue.

## Épreuves (§ 8 du plan, E4)

- **Contrat de l'API identique** pour les deux moteurs : les tests existants du contrôleur deviennent paramétrés par moteur (mêmes entrées, mêmes formes de réponse, mêmes codes : 200, 400, 401, 404, 413, 429).
- Arrêt en cours (`DELETE`) avec chaque moteur ; deux calculs simultanés et un troisième refusé (429) ; relais vers Timefold sur un problème que le noyau refuse ; refus d'une valeur inconnue de `SOLVER_MOTEUR`.
- **Score Timefold de la réponse égal au score du noyau** (niveaux dur et moyen ; le niveau souple : égal, ou l'écart expliqué au rapport) sur `college-fictif.json`, `deux-regimes.json`, `marge-active.json` et les deux épinglées d'E3b.
- Les cinq cas de B1 : zéro faute nouvelle, fautes héritées rendues à part.
- **Mémoire** : un problème de 5 000 leçons (générateur du banc, données fictives) avec le noyau, deux calculs en même temps, `-Xmx1g` : point d'arrêt si le service dépasse 1 Go. Donne le pic mesuré et la commande.
- Empreintes (point 7) ; suite du banc ; fichiers sous 250 lignes, commentaire de rôle en tête, noms en français.
- Maven absent du poste : compile et lance ce que tu peux avec `javac` et JUnit, dis-le au rapport ; le coordinateur lance `mvn test` et construit l'image.

## Hors périmètre

`backend/` (E5), `frontend/`, `bench/` (lecture seule ; un outil d'épreuve à toi va dans `solver/src/test/` ou hors dépôt), le reste de `noyau/` (point 7), `contraintes/` et `domain/` sauf ce que le relais exige d'ajouter au DTO de réponse ; `docs/plan/suivi.md`, `decisions.md`. Pas de dépendance ajoutée au `pom.xml`. Graines 301 à 303 et ITC-2007 paires : **scellées**, jamais lues.

## Rapport

Dans `..\boites\codex\sortie\` : commits, bundle et son SHA-256, ce qui a changé dans `noyau/` ligne par ligne, empreintes, tests par moteur, mémoire, commandes exactes, fiche de session sur la branche. Pas de `git push`, pas de ligne de co-auteur Claude. Points d'arrêt : un niveau dur non nul sur une séance placée par le noyau ; mémoire au-delà de 1 Go ; une empreinte différente.
