# Session du 2026-12-05 · MOT-14 / CX-25 · `feat/mot-14-noyau-produit`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-noyau-produit` |
| Base produit | `327f8eae`, avec les PR #333, #334 et #332 |
| Source du noyau | `723961c7` |
| Commit de code | `04ed1cf8` |

## Objectif et plan

Étape E2 du plan `docs/conception/moteur-planification/mot-14-integration-noyau.md`, validé par le chef à `c9b4b2eb` sur `etude/mot-14-integration-noyau`. Mission révisée `bench/tasks/TASK-CX-25-noyau-dans-solver.md` à `54d8080d`, complétée par les messages du coordinateur à 01 h 05 et à 02 h 05.

## Fait

- `04ed1cf8` place le noyau autonome dans `solver/src/main/java/ma/hestim/solver/noyau/`. `TemoinFenetre` y accompagne `Recuit`.
- Le lanceur de recette `NoyauBanc` compile dans le même paquet avec les lanceurs d’essai. Il reprend la boucle de rejeu avec les mêmes poses, retraits et vérifications, et appelle les deux méthodes d’affichage désormais accessibles au paquet. Le calcul passe par `Noyau.main`.
- La bascule essayée du banc et son script d’empreintes sont dans `2026-12-05-cx-25-e2-recette.zip`, dans la boîte de sortie Codex. Le banc de référence est à `723961c7`. Le service produit utilise Timefold.

## Vérifié

- Compilation autonome sous Java 17, 34 fichiers. `jdeps` relève uniquement `java.base`. 33 fichiers correspondent à la référence après retrait de leur déclaration de paquet. `Noyau.java` perd son dispatch d’audit et la boucle déplacée, et expose les deux affichages au paquet.
- Empreintes identiques, **252/252**. Les quatre séries de 63 couvrent le calcul hebdomadaire, le calcul daté et leurs fenêtres. Les deux audits produisent chacun trois lignes identiques octet pour octet sur le cas Q39.
- Suite complète du banc, **850 réussites, deux échecs et 1 916 sous-tests réussis**. Après correction du nom de classe dans la sonde d’arrêt, les deux cas en échec passent au rejeu ciblé, soit **852/852 tests validés sur les deux passages**. Le second cas exerce la construction partielle avec un budget d’une seconde.
- Maven absent du poste, **0 test Maven exécuté**. La connexion au moteur Docker est refusée au compte de la session. La construction de l’image reste à vérifier en recette.

## État laissé

MOT-14 E2 livré pour recette dans `2026-12-05-cx-25-e2-noyau-solver.bundle`, référence `refs/codex/cx-25`. Le Git partagé est en lecture seule dans cette session. Les commits du bundle ont été créés dans un Git local isolé. Le dossier de mission contient les fichiers livrés et sa branche partagée pointe sur `cff0b7fc`.

## Reste à faire

1. Le coordinateur importe le bundle, relit E2, lance `mvn -q test` sous Java 21 et vérifie la construction de l’image.
2. Le chef publie la branche, ouvre la PR E2 vers `main` et décide de sa fusion après recette.
3. Après fusion, le coordinateur bascule le banc sur les sources de `solver/`.

## Commande pour le chef de projet

Après import de la branche et recette, depuis le dossier `mot-14-noyau-produit`, publier la branche et ouvrir sur GitHub une PR vers `main` intitulée « MOT-14 E2 · Déplacer le noyau dans le solveur ».

```powershell
git push -u origin feat/mot-14-noyau-produit
```

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-25 sur feat/mot-14-noyau-produit dans
..\travaux-planner\mot-14-noyau-produit. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la mission CX-25 révisée à 54d8080d sur la branche du banc
et cette fiche. Le noyau E2 est livré via refs/codex/cx-25 dans le bundle
2026-12-05-cx-25-e2-noyau-solver.bundle. Importe-le selon le rapport Codex.
Les 252 empreintes et les deux audits concordent avec 723961c7.
Vérifie Maven sous Java 21 et la construction de l’image du solveur.
Après fusion par le chef, bascule le banc sur les sources de solver/.
N’ouvre aucun autre lot sans consigne.
```
