# CX-24 : lire le fichier d'arrêt sans ralentir le recuit

Branche `etude/mot-14-epinglees`, dossier `mot-14-epinglees`, base : le commit de CX-23 importé. Livraison par bundle vers `refs/codex/cx-24`.

## Pourquoi

Recette d'E1 sur le serveur (4 déc., T1 point 4 de Claude n° 2, réserve 1). Avec `--stop-file` vers un fichier **absent**, privé 800 (graine 201), 3 000 000 coups, même trajectoire (empreintes identiques), le débit tombe à **36,5 %** de celui sans fichier (15 paires alternées, cœurs 2 et 3, min 33,5 %, max 41,5 %). Cause lue : `Execution.continuer()` appelle `arretDemande(maintenant)`, donc `Files.exists(fichierArret)`, **à chaque coup** (`Execution.java:43-46` et `:61-64`). Le point d'arrêt du banc est −5 %.

## À faire

1. `Execution.java` : ne consulter le fichier d'arrêt qu'au plus toutes les 50 ms (le `nanoTime` du coup est déjà lu), ou tous les `intervalle` coups ; choisis et dis pourquoi. Le délai sans progrès (`--idle-seconds`) garde sa précision actuelle. `arretDemande()` sans argument (appelé hors boucle) lit toujours le fichier.
2. Tests : un arrêt demandé **pendant** le recuit est vu en moins de 200 ms ; l'arrêt avant la construction (`test_arret_demande_avant_la_construction`) reste vrai ; la trajectoire avec un fichier absent est identique à celle sans fichier (empreinte).
3. Mutant à la main, dans une copie à toi : supprimer la lecture du fichier dans la boucle. Donne le test qui le tue.
4. Suite complète : `bench/kernel bench/moves bench/verifier bench/adapters bench/generator`.
5. Le coordinateur refait la mesure sur le serveur : critère de fusion, médiane ≥ 95 %.

## Règles

- Fichiers permis : `bench/kernel/java/Execution.java` (et, si nécessaire, `Recuit.java`), `bench/kernel/test_arret.py`, ta fiche de session.
- ITC-2007 pairs et graines 301 à 303 scellées.
- `git add <fichiers>`, aucune ligne de co-auteur, pas de push. Rapport dans `sortie\`.
