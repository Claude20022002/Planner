# Fiche de session · Coordination de Cursor · 27 déc. (6)

| | |
|---|---|
| Branche | `doc/coordination-cursor-2026-12-24` |
| Rôle | coordination seule depuis 8 h 18 (« Limite de token atteinte sur vs code. Il faut que tu gères sans vs code ») ; code aussi |
| Cap | finir l'application mobile, essai du chef sur iPhone (en cours), puis un vrai Android |

## Fait

- **Fusions** du 27 : #698, #708, #701, #703, #700, #694 (`16e6a51f`). Détail dans `boites\co-coordination\fusions.md`.
- **#715**, essai du 27 déc. : champs centrés, chargement, menu qui se ferme en glissant, déconnexion douce, formulaire de disponibilité, absence dans Reports. Puis `d1b8f725` : la feuille et son défilement ne partagent plus une référence React (échec ESLint de la CI).
- **#712** réunie avec `main` et #715. **#716**, neuve : éditeur de quiz (MOB-25 lot B) et suivi animé du direct. Plan : avenant du 27 déc. de `mob-25-espace-du-prof.md`, visé par la coordination.
- **Essai** : dossier `essai-iphone`, `main` avec #694, #702, #712, #714, #715 et #716. Une classe simulée répond aux quiz en direct.

## Vérifié

- #712 réunie : 212 suites, 1 669 tests. Ensemble de l'essai avant `d1b8f725` : 219 suites, 1 788 tests. Après : 37 tests ciblés sur #716, 19 sur #715, ESLint sans erreur.
- Sur le serveur d'essai : créer, dupliquer et ordonner des questions ; donner en direct ; la répartition arrive au téléphone du prof, pas dans la vue projetée.
- **Non fait** : vue à l'écran d'un vrai téléphone ; test d'intégration du suivi en local (laissé à la CI).

## État des PR à 10 h 25

| PR | Objet | Tête | État |
|---|---|---|---|
| #715 | correctifs de l'essai | `d1b8f7253ec133fe6c2d97631498fe586d3563d7` | CI en cours, Test Mobile vert |
| #712 | quiz et classe | `691f5a7a575edf35ab5555eb70132dc86d567077` | idem ; après #715 |
| #716 | éditeur de quiz | `f03b69bcf2a6b08a37b0f5d252d277d543795c4d` | idem ; après #712 ; fiche en local |
| #714 | stages encadrés | `09cd8d1480c44937bf271ebd4b76e600ca0b0372` | verte, en conflit ; après #712 ; résolution gardée par `git rerere` |
| #702 | cours de l'étudiant | `54470c2956c571986a9601e7481a58ed5b99ca99` | verte ; attend l'avis du chef |
| #710 | historique du direct | `c7efc1960af72d1f6474326538aabf11a5e5ceb7` | verte ; avant #709 |
| #711 | « Reportée » partout | `649388471018f41ff63a6d66de11aa2c8a88253c` | verte ; écrans à voir |
| #707 | catalogue des jeux | `1e1512f13beb4ecbb411f92f33493de2d662ad1b` | verte ; jamais vue dans un navigateur |
| #709 | QJE-14c, migration 0085 | `f9bdd132ef3edc8e7b8e7eabb1e5f544ffef8dd8` | un échec attendu tant que #710 manque ; fusion par le chef |

Ces PR sont des brouillons. #702, #707, #709, #710, #711 et #716 ont des commits de documents en local, non poussés.

## Reste à faire, dans l'ordre

1. Retour du chef sur l'essai, puis fusions dans l'ordre du tableau.
2. Plan court de **QJE-19 lot 1** (sondage, nuage de mots, échelle, question ouverte, question rapide, en direct), à valider par le chef. Son code dépend de #709. Ensuite, image dans une question.
3. Après l'essai : arrêter le serveur et la base d'essai, retirer la ligne `essai-iphone-chef` du verrou, relancer les recettes R1, R3, R2.
4. L'adresse du serveur gardée par le téléphone en développement : vrai correctif (seul l'essai est corrigé). Supprimer `mobile/src/etudes/friseVerticale.js`.
5. Plus tard : MOB-24 lots B (0135), C, D ; MOB-25 lots D, E, F ; COU-15 (0134) ; fil de stage de l'étudiant avec notification ; « À remplir » mobile ; T8 (#689) ; #579.

## Questions en attente pour le chef

1. Pendant un sondage en direct, le prof voit-il les résultats arriver, et la classe seulement à la fin ? Proposition : oui.
2. R1 : la relancer avec un seuil de mémoire abaissé à 0,5 Go ?
3. Mise en production de #705 et #706 à partir de `01500983` ?
4. Accord sur l'essai du studio.
5. Relecture des textes arabes ; compte Apple Developer.
6. Créer des séances fictives pour R3 ?

## Prompt de reprise

Il contient des repères du poste et reste hors du dépôt : `..\travaux-planner\hors-depot\reprises-2026-12-27\coordination-cursor.md`.
