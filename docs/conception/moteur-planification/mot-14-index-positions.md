# MOT-14 · P2 : index des séances par position

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · MOT-14, optimisation du noyau, piste P2 |
| Branche | `refactor/mot-14-index-positions` (depuis `origin/main`, `71a07faf`) |
| Rédigé par | session Claude Code (Claude Opus 5.5), le 23 déc. 2026 |
| Taille | S, sans migration, sans enjeu de sécurité, sans choix de produit |
| **Validé** | plan visé avec l'étude par Claude20022002 le 2026-12-23 (« je valide tes propositions ») ; départ demandé le même jour (« commence P2 dans une nouvelle branche ») |

Cette fiche renvoie à l'étude [`mot-14-optimisation-noyau.md`](mot-14-optimisation-noyau.md). L'étude est sur la branche `etude/mot-14-optimisation-noyau` ; les sections qui concernent P2 sont les § 4.2, 5, 7, 8, 9.2 et 10. La fiche ne reprend que ce qui guide le code, et deux précisions.

## Ce qui change

- `Etat` tient `occupants` : pour chaque position (`2c` pour une séance simple, `2c + 1` pour une double), l'ensemble des leçons posées, en bits (`d.mots` mots par position). Il est mis à jour dans `poser` et `retirer`.
- `Voisinages.kempe` (mode FILTRE, celui de la production) parcourt `occupants[2c] | occupants[2c+1]`, filtré par la ligne de `d.conflits`, au lieu de toutes les leçons. `Voisinages.reaffecter` parcourt le même ensemble, filtré par les leçons mobiles, au lieu de toutes les mobiles.
- Les bits se lisent par indices croissants : mêmes leçons, même ordre, mêmes tirages au hasard. Le résultat est identique à coups égaux.
- Rien d'autre ne change : ni `suivreChevauchements` (stratégie KEMPE, hors production), ni `Controle`, ni G1, ni G2.

## Deux précisions au plan de l'étude

1. **Toutes les leçons sont posées pendant le recuit.** L'index ne tient que les leçons posées. Ce n'est pas une limite, pour trois raisons :
   - Le recuit ne démarre que si `Construction.construire` rend vrai. Elle ne le fait qu'avec toutes les leçons posées, sans faute dure, ou avec le départ chargé en entier (`Calcul.lancer`, `Noyau`).
   - Chaque coup ne vise que des créneaux du domaine de la leçon.
   - Le code actuel plante déjà sur une leçon non posée (`penalite` lit `creneau = -1`).

   Aucune boucle de secours n'est gardée pour ce cas.
2. **Forme du test.** `IndexPositionsTest` compare le nouveau `Voisinages` à une copie de l'ancien, gardée dans le test (`VoisinagesAvant`, le « voisinage de référence » du § 8). La comparaison se fait **coup par coup**, sur le même état et avec la même graine : leçons, créneaux et salles proposés, dans le même ordre, et refus de gelées. Si chaque proposition est identique et consomme les mêmes tirages, le témoin et le nombre d'évaluations le sont aussi. Le test vérifie aussi l'index contre l'état après chaque série de coups appliqués. Il porte sur trois problèmes fictifs générés dans le test, avec plus de 64 leçons (plusieurs mots par position), des séances doubles, des épinglées et une fenêtre de gelées. Un coup sur quatre est appliqué, pour que l'état évolue.
   - Mutants à tuer (§ 8) : ne lire que la position `2c` ; ne pas effacer au retrait ; parcourir dans un autre ordre.

## Vérification et mesure

- Tests Java du solveur, plus les tests du banc `bench/kernel` relancés sur une branche de mesure (le banc n'est pas sur `main`).
- Protocole du § 9.2 de l'étude, sur le serveur, lancé par le chef ou le coordinateur :
  - empreintes identiques à coups égaux sur les 63 instances de CX-17 et sur 42 fenêtres datées ;
  - débit en 15 blocs ;
  - succès : médiane appariée des coups/s ≥ 1,03 sur privé 800 moyen, et aucun scénario sous 0,98.
- Retour arrière : l'image précédente (`deployer.sh --retour`).
