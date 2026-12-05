# CX-25 : E2, le noyau entre dans `solver/` (une seule copie)

Plan validé par le chef le 4 déc. : `docs/conception/moteur-planification/mot-14-integration-noyau.md` (branche `etude/mot-14-integration-noyau`, dossier `..\mot-14-integration-noyau`), § 3 réponse 5, § 5, § 8 (E2), § 9. Lis-le d'abord.

Branche **`feat/mot-14-noyau-produit`**, depuis `origin/main` (`b069d94a`), dossier `..\travaux-planner\mot-14-noyau-produit`. Livraison par bundle vers `refs/codex/cx-25`. Source du noyau : `etude/mot-14-banc-solveur` à **`723961c7`** (E1 intégrée), dossier `..\mot-14-banc-solveur`, **lecture seule**.

## Ce qui change

1. Les sources de `bench/kernel/java/*.java` (à `723961c7`) vont dans `solver/src/main/java/ma/hestim/solver/noyau/`, avec la ligne `package ma.hestim.solver.noyau;`. **Rien d'autre ne change dans la logique.** Les seuls écarts permis : la ligne `package`, les visibilités strictement nécessaires (`public`), les `import` qui en découlent. Chaque autre écart s'écrit dans le rapport avec sa raison.
2. **Révisé le 5 déc., 1 h 15** (premier passage arrêté à raison, décision du coordinateur dans `decisions.md`) : `TemoinFenetre` **entre** dans `solver/…/noyau/` avec `Recuit`, qui s'en sert. Restent au banc : `EssaiFenetre`, `EssaiPartiel`, et les options `--audit` et `--audit-heritage`. La boucle de rejeu de `Noyau.java` (l. 78-119) va **à l'identique** dans un lanceur du banc déclaré dans le paquet `ma.hestim.solver.noyau` et compilé avec les sources de `solver/` ; les deux méthodes d'affichage (`SCORE`, `HERITEES`) passent en visibilité de paquet (pas `public`) ; ce lanceur distribue l'audit et le calcul, avec les sorties d'aujourd'hui. Base : `origin/main` **avec #333**.
3. Le noyau n'est branché à rien : ni contrôleur, ni réglage, ni Spring (c'est E4). Aucune dépendance ajoutée au `pom.xml`.
4. Côté banc, **sans le commiter dans `etude/mot-14-banc-solveur`** : un essai local qui compile le banc depuis `solver/…/noyau/` (plus le point d'entrée du banc) au lieu de `bench/kernel/java/`. La bascule réelle du banc se fera après la fusion de la PR, par le coordinateur.

## Épreuves (critères du plan, § 8)

- **Empreintes** : mêmes séries que ta recette de CX-22b (`2026-12-04-etude-mot-14-epinglees-4.md`) : 63 exécutions par série, sept stratégies, hebdomadaire, daté, fenêtres hebdomadaires et datées ; **identiques** entre les classes compilées depuis `bench/kernel/java/` à `723961c7` et celles compilées depuis `solver/…/noyau/`. Une seule différence = point d'arrêt.
- Suite du banc entière, compilée depuis `solver/…/noyau/` : tous les tests réussis (nombre au rapport ; à `723961c7` : 851 réussis, `test_external_timeout` instable sous charge sous Windows).
- `solver/` : `mvn -q test` réussi (pas de `mvnw` dans `solver/` ; si Maven manque sur le poste, le dire au rapport : le coordinateur lance la suite), nombre de tests au rapport ; l'image se construit comme avant (aucun changement de `Dockerfile`).
- Taille : fichiers déplacés inchangés en longueur (± les lignes `package`/`import`).

## Hors périmètre

`backend/`, `frontend/`, `solver/…/rest`, `contraintes`, `domain` (la marge y écrit : #333, #334, #337), `docs/plan/suivi.md`, `decisions.md`. Graines 301 à 303 et ITC-2007 paires : scellées.

## Rapport

Dans `..\boites\codex\sortie\` : commits, écarts au point 1 avec raison, empreintes (nombre identiques sur nombre), tests du banc et de `solver/`, commandes exactes. Pas de `git push`, pas de ligne de co-auteur Claude.
