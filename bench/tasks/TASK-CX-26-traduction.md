# CX-26 : E3, la traduction du problème reçu vers le noyau

Plan validé par le chef le 4 déc. : `docs/conception/moteur-planification/mot-14-integration-noyau.md` (branche `etude/mot-14-integration-noyau`, dossier `..\mot-14-integration-noyau`), § 4 (« Traduction »), § 5, § 8 (E3), § 9. Lis-le d'abord. E1 (CX-22 à CX-24) et E2 (CX-25, #339) sont fusionnées : le noyau est dans `solver/src/main/java/ma/hestim/solver/noyau/`, branché à rien.

Branche **`feat/mot-14-traduction`**, depuis `origin/main` (`0d06663a`), dossier `..\travaux-planner\mot-14-traduction`. Livraison par bundle vers `refs/codex/cx-26`. Banc : `etude/mot-14-banc-solveur` à `2d3fcd25`, dossier `..\mot-14-banc-solveur`, **lecture seule** (`bench/kernel/export.py`, `bench/verifier/inputs.py`, `bench/margin` (`bounds`), `bench/generator/`).

## Ce qui change

1. `solver/src/main/java/ma/hestim/solver/moteur/Traduction.java` (créé, environ 200 lignes ; une classe par section si un fichier dépasse 250 lignes) : à partir d'un `EmploiDuTemps` déjà validé par `ProblemeRecu`, écrit **en mémoire** le texte N1 qu'`export.py` écrirait pour le même JSON, au **profil `full`** (celui du produit), et rend les tables de correspondance (leçons, créneaux, salles), comme `export.Index`, pour relire la solution à E4. Aucun fichier écrit : le système de fichiers du service est en lecture seule.
2. Dans le noyau, **un seul changement permis** : `Lecture` accepte un flux (`InputStream`) en plus d'un `Path`, et `Donnees` une `Lecture` construite ainsi, avec la visibilité strictement nécessaire depuis `ma.hestim.solver.moteur`. Rien d'autre dans `noyau/`. Les empreintes de CX-25 doivent rester identiques.
3. Le calendrier daté (section du calendrier d'`export.py`) n'existe pas dans le domaine de `main` : hors E3. Si `EmploiDuTemps` porte un jour un calendrier, la traduction le **refuse** par une erreur claire (pas de traduction partielle silencieuse).
4. Rien n'est branché : ni contrôleur, ni réglage, ni Spring (c'est E4). Aucune dépendance ajoutée au `pom.xml`.

## Concordance (critère du plan : « un champ différent » = point d'arrêt)

Même JSON des deux côtés : `export.py` (profil `full`) d'une part ; désérialisation Jackson en `EmploiDuTemps` puis `Traduction` d'autre part.

- **Texte N1 identique octet pour octet**, à une exception près : les numérotations tirées d'un **ensemble sans ordre dans le domaine Java** (par exemple `Set<String> equipementsRequis`, les `Set<Long>` de groupes et d'enseignants) se comparent après une renumérotation canonique des deux côtés. Chaque exception est listée au rapport avec le champ Java qui la cause. Aucune autre.
- **Mêmes empreintes de calcul** : le noyau lancé sur le texte d'`export.py` et sur celui de `Traduction` rend les mêmes empreintes (sept stratégies, graines 1, 31 et 99, mêmes coups qu'à CX-25), sur un échantillon d'au moins une instance par famille. Si la renumérotation canonique change une empreinte, c'est un point d'arrêt : le dire, ne pas contourner.
- **Entrées** : toutes les familles de `bench/generator/` (petite taille suffit, une graine chacune), avec et sans épinglées, dont les cinq cas de B1 de CX-22 (épinglées fautives) ; `solver/src/test/resources/college-fictif.json` et `concordance-declarees.json` ; au moins une instance avec distanciel, deux régimes, contraintes déclarées, `marge_places` et `capacite_max`. Les problèmes produits par `probleme.js` sur une base de test viennent **à l'étape suivante** (E3b, le coordinateur les produit) : prévois que l'épreuve prenne un dossier de JSON en entrée.
- **Mutants** : au moins quatre mutants de `Traduction` (ordre des leçons, poids du profil `core` laissé, épinglée sans créneau, trajet par défaut) que l'épreuve attrape ; résultat au rapport.
- **Garde dans la CI** : un test Maven de `solver/` compare `Traduction` à des fichiers N1 de référence **écrits par `export.py`** et commités en ressources de test (`solver/src/test/resources/n1/`), pour les deux JSON du produit et deux ou trois petites instances générées (données fictives seulement). Une commande unique, écrite au rapport, régénère ces références depuis le banc.

## Épreuves

- Suite du banc entière (compilée depuis `solver/…/noyau/`), nombre au rapport : 852 à CX-25.
- `solver/` : si Maven manque sur le poste, le dire au rapport ; le coordinateur lance `mvn test` et construit l'image.
- Fichiers de moins de 250 lignes, commentaire de rôle en tête, noms en français.

## Hors périmètre

`backend/`, `frontend/`, `solver/…/rest`, `contraintes`, `domain`, `docker-compose.yml`, `application.properties` ; `bench/` (lecture seule : un outil d'épreuve à toi va dans ton dossier de mission, hors dépôt, ou dans `solver/src/test/`) ; `docs/plan/suivi.md`, `decisions.md`. Graines 301 à 303 et ITC-2007 paires : **scellées**, jamais lues.

## Rapport

Dans `..\boites\codex\sortie\` : commits, bundle et son SHA-256, liste des exceptions de numérotation avec leur champ, concordance (nombre identiques sur nombre, par famille), empreintes, mutants, tests du banc et de `solver/`, commandes exactes, fiche de session dans `docs/sessions/` de la branche. Pas de `git push`, pas de ligne de co-auteur Claude. Point d'arrêt : un champ différent hors des exceptions permises, ou une empreinte différente.
