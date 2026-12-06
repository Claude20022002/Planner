# Session du 2026-12-05 · MOT-14 / CX-25 · `feat/mot-14-noyau-produit`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-noyau-produit` |
| Base produit | `b069d94a` |
| Source du noyau | `723961c7`, dans `..\mot-14-banc-solveur` |

## Objectif et plan

E2 du plan `docs/conception/moteur-planification/mot-14-integration-noyau.md`, validé par le chef à `c9b4b2eb` sur `etude/mot-14-integration-noyau`. La mission `bench/tasks/TASK-CX-25-noyau-dans-solver.md` est à `46dd336b` sur `etude/mot-14-banc-solveur`.

## Fait

Point d’arrêt avant le déplacement des sources. Dans `Noyau.java`, `--audit` et `--audit-heritage` appellent `auditer`, qui lit une suite de placements, modifie `Etat`, vérifie chaque état via `Controle` et appelle les deux méthodes d’affichage privées que le calcul utilise aussi. Extraire cette logique demande davantage qu’un lanceur qui délègue au paquet Java.

`Recuit.java:9,32` référence et instancie directement `TemoinFenetre`. Le témoin conserve et restaure la meilleure affectation des leçons mobiles pendant le recuit. `EssaiFenetre` et `EssaiPartiel` lancent des épreuves depuis le banc.

## Vérifié

- Les sources du banc correspondent à `723961c7`. `javac -encoding UTF-8 -d <sortie> <sources>` compile les **36 fichiers** de référence sous Java 17. La compilation des **33 fichiers** après omission des deux lanceurs d’essai et de `TemoinFenetre.java` échoue avec **2 erreurs** dans `Recuit.java`, lignes 9 et 32.
- Empreintes comparées **0/252**, tests pytest **0**, tests Maven **0**. Les épreuves de déplacement attendent la reprise d’E2. `mvn` est absent du `PATH` de la session. L’image du solveur reste à vérifier.
- La tête locale `origin/main` à `b069d94a` ne contient pas la branche de l’étape 3 de la marge (#333), préalable inscrit au § 9. La fiche 15 du coordinateur confirme que #333 attend sa fusion.

## Questions

1. Quel découpage retenir ? Proposition au coordinateur de garder `TemoinFenetre` dans le paquet de production avec `Recuit` et de compiler les lanceurs d’essai et l’audit depuis le banc, dans le même paquet au moment des tests. L’audit reprendrait la boucle de rejeu exacte et partagerait les deux méthodes d’affichage via une visibilité de paquet. Le lanceur du banc conserverait les deux options et transmettrait le calcul ordinaire au `Noyau` déplacé. Proposer cette correction du périmètre E2 avant le visa du chef.
2. Quand reprendre le portage ? Proposition de partir de `main` après la fusion de #333, conformément au § 9 du plan.

## État laissé

MOT-14 / CX-25 arrêté avant le portage. La fiche est le seul changement livré. Le chef n’a ni branche produit à publier ni PR E2 à ouvrir à ce stade.

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-25 sur feat/mot-14-noyau-produit dans
..\travaux-planner\mot-14-noyau-produit. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche, la mission TASK-CX-25-noyau-dans-solver.md
et le plan mot-14-integration-noyau.md sur leurs branches d’origine.
Vérifie l’arbitrage sur TemoinFenetre et l’audit, le visa du périmètre E2
et la fusion de #333. Reprends depuis les sources 723961c7 en lecture seule.
Compare 4 séries de 63 empreintes et arrête-toi à la première différence.
Joue la suite du banc et mvn -q test dans solver si Maven est présent.
Livre par bundle vers refs/codex/cx-25. Ne pousse pas et n’appelle pas gh.
```
