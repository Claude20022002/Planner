# Fiche de session · Coordination de Cursor · 27 déc. (7)

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6) |
| Branche | `doc/coordination-cursor-2026-12-24` |
| Rôle | coordination seule, et code de COU-02, MOB-24 lot D1 et COU-16 |
| Cap | finir l'application mobile, avec l'essai du chef sur iPhone |

## Fait

- **Fusions du 27** : #702, #712 (avec #715), #721 (avec #716 et #720), #717, #718, #722 (migration 0136), #719 et #723. Les trois dernières avec l'accord exprès du chef. Détail dans `boites\co-coordination\fusions.md`.
- **COU-16**, le cours de l'étudiant en deux onglets, avec « À faire » : plan et maquette validés par le chef ; lot 1 (serveur) fusionné (#723, migration 0135) ; lot 2 (téléphone) codé et mis dans l'essai.
- **Essai iPhone** : l'adresse du PC avait changé. Un script montre maintenant ce qui tourne, lance ce qui manque et suit l'adresse. Les programmes ne dépendent plus d'une session ouverte.
- **Anciennes sessions closes** à la demande du chef : R1, R3 et #579, MOB-16 lot 5b, MOB-23 lot 3, MOB-20 N1. Leurs dossiers n'ont aucun fichier non commité. Aucun dossier de travail n'a été supprimé.
- **Prompts neufs**, hors du dépôt : la coordination, puis cinq sessions de travail.

## Vérifié

- `main` à `afde7001` (#719) : tous les contrôles verts, images publiées.
- `main` à `c003fa52` (#723) : contrôles lancés, à lire. #723 était entièrement verte.
- COU-16 lot 1 : 20 tests d'intégration et 14 tests unitaires. Lot 2 : 1 797 tests du téléphone, ESLint sans erreur.
- Essai : connexion d'un étudiant et ouverture d'un support par l'adresse du téléphone.
- **Non vérifié** : aucun écran de COU-16 vu par cette session sur un vrai téléphone, ni avec un lecteur d'écran, ni en sombre, ni à 200 %.

## État laissé, à reporter dans `suivi.md`

| Fonction | État |
|---|---|
| COU-02 | règle de retard et ouverture des devoirs dans `main` ; réglages de production à poser |
| COU-16 | lot 1 dans `main` (#723, migration 0135) ; lot 2 dans #724, en brouillon, en essai chez le chef ; lot 3 (site) à faire |
| MOB-24 | lots A et D1 dans `main` ; lot B : reste le titre du prof ; lot C à faire |
| MOB-25 | lots A et B dans `main` ; lot C dans #707, en conflit |
| MOB-23 lot 3 | #714, en conflit avec `main` |
| QJE-19 | lot 1a dans #710, verte ; lot 1b : plan validé, après #709 et #710 |
| QJE-14c | #709, un échec attendu tant que #710 manque ; fusion par le chef |
| EDT, « Reportée » partout | #711, verte ; écrans à voir |

## Reste à faire, dans l'ordre

1. Avis du chef sur COU-16 lot 2, puis accord de fusion ; lot 3 ensuite.
2. #710, #709, puis le vote en direct.
3. #714, #711, #707.
4. MOB-24, titre et séances du prof.
5. Après l'essai iPhone : recettes R1, R3 avec #579, R2.

## Questions en attente pour le chef

1. Son avis sur les écrans de COU-16.
2. R1 : descendre le seuil de mémoire à 0,5 Go ? R3 : créer deux séances fictives le jour de la recette ?
3. Relecture des textes arabes ; compte Apple Developer ; accord sur l'essai du studio.
4. Les deux vérifications avant la production : clés de stockage, nombre de supports existants.

## Prompt de reprise

Il contient des repères du poste et reste hors du dépôt : `..\travaux-planner\hors-depot\reprises-2026-12-28\0-coordination.md`.
