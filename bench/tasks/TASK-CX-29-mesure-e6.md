# CX-29 : E6a, préparer la mesure du noyau intégré

Plan validé par le chef le 4 déc. : `docs/conception/moteur-planification/mot-14-integration-noyau.md` (dossier `..\mot-14-integration-noyau`), § 2 (B5), § 5 (ligne `bench/adapters/`), § 9 (E6), § 10. E3, E4 et E5 sont recettées par le coordinateur (PR #367, #371, #375). L'image du service avec les deux moteurs existe sur le poste (`planner-solver:cx27`).

Branche **`etude/mot-14-e6`**, depuis `origin/etude/mot-14-banc-solveur` (`8d118aa3` ou plus récent), dossier `..\travaux-planner\mot-14-e6`. Livraison par bundle vers `refs/codex/cx-29`.

E6 se fait en deux temps. **E6a, cette tâche** : tout ce qu'il faut pour mesurer, sans mesurer. **E6b**, plus tard : la mesure sur le serveur, lancée par le coordinateur avec l'accord du chef, après le gel des critères.

## Ce qui est à faire

1. **Adaptateur « noyau par le service »** dans `bench/adapters/` : le même chemin que l'adaptateur `timefold` (conteneur neuf par calcul, `SolverService`), avec `SOLVER_MOTEUR=noyau` passé au conteneur. Un identifiant de solveur nouveau (proposition : `planner-noyau`), et `timefold` inchangé. Chaque enregistrement garde le champ `moteur` de la réponse (`demande`, `utilise`, `raisonRelais`) et `fautesHeritees`. **Un relais vers Timefold compte comme un échec du noyau** dans les verdicts, même si le planning rendu est bon : il est enregistré à part, jamais mêlé aux réussites du noyau. Le statut reste décidé par le vérificateur du banc (contrat, § 5 et § 7), jamais par la réponse du service.
2. **Profil complet et épinglées (B5)** : le générateur sait aujourd'hui produire des instances au profil `core`, sans épinglée. Ajouter de quoi produire le jeu E6 : profil `full`, et une part de séances épinglées (avec et sans faute héritée, comme les cinq cas de B1). Mêmes graines que le jeu de développement ; **graines 301 à 303 et ITC-2007 paires scellées**, jamais lues ni produites. Les empreintes des instances existantes ne changent pas (sans l'option nouvelle, le générateur rend exactement la même chose).
3. **Protocole E6**, `bench/tasks/E6-PROTOCOLE.md` (moins de 200 lignes) : jeux mesurés (core et full, avec et sans épinglées), budgets, répétitions, ce qui est comparé (avant = Timefold, après = noyau par le service), et les **critères proposés**, écrits avant toute mesure : par exemple part des cas résolus, aucune faute nouvelle, part des relais, mémoire sous 1 Go, temps. Chaque critère avec son seuil chiffré et la raison du chiffre. Ce sont des **propositions** : le chef les gèle avant E6b. Une section « Exécution invalide » dit ce qui annule un passage (point d'arrêt du plan).
4. Commande exacte de la mesure E6b (le script du banc qui tourne les deux adaptateurs sur le jeu E6), et commande courte de vérification sur 3 instances du jeu de développement, que le coordinateur lancera sur le poste avec Docker.

## Épreuves

- Tests du banc : l'adaptateur nouveau contre un faux service HTTP (réussite, relais, partiel, fautes héritées, erreur) ; le générateur rend les mêmes empreintes sans l'option ; avec l'option, les épinglées respectent le contrat. Un test par cas, qui échoue sur le code d'avant.
- Suite du banc complète (856 tests à E4) : aucun test cassé.
- Tu ne peux lancer ni Docker ni le service : écris la commande, le coordinateur la lance.

## Étude suivie (consigne du chef du 5 déc.)

`docs/etude-marche/17-pages-solveurs.md`, P-100 : comparer à budget identique, avec le protocole figé et les répétitions, y compris quand Planner perd. Le protocole E6 doit tenir P-100. Au rapport, en deux phrases : en quoi ce protocole est plus honnête que la comparaison job-shop d'Hexaly citée dans l'étude.

## Hors périmètre

`solver/`, `backend/`, `frontend/`, toute mesure sur le serveur, toute activation du noyau, `docs/plan/suivi.md`, `decisions.md`. Rien de réel : les données de terrain restent hors du dépôt.

## Rapport

Dans `..\boites\codex\sortie\` : commits, bundle et SHA-256, tests lancés, commandes exactes de vérification et de mesure, les deux phrases sur l'étude, fiche de session sur la branche. Pas de `git push`, pas de ligne de co-auteur Claude. Point d'arrêt : une empreinte existante qui change.
