# TASK-CX-21b · Part placée d'un partiel : vérificateur

À lancer **après la recette de CX-21**, même branche, avant CX-22. Décision du chef (4 déc., Q37). Contrat § 3.8, « Comparer deux partiels » (schéma `placed_share` déjà écrit). Le vérificateur s'écrit d'après le contrat seul.

## À faire

`bench/verifier/` : `placed_share` dans le rapport, sur toute solution (complète : parts égales à 1) ; une fonction `compare_partials(a, b)` qui rend -1, 0 ou 1 selon D4, D3, `C`, par produits croisés d'entiers. `bench/adapters/` : le champ passe dans le `run_record` quand il existe.

`bench/adapters/tests/` : trois mutants du coordinateur survivent à CX-21. (a) `format_v14` sans `lecon["type"] == "occupation"` : une occupation qui porte tous les champs v1.3 doit être refusée ; (b) `common.reconcile` et (c) `timefold/engine._judge` sans leur refus des `inherited_violations` : une solution rendue « faisable » par le moteur, avec une libre, deux épinglées en faute de trajet (h12) et aucune faute nouvelle, doit finir en `error`. Un test par mutant.

## Épreuves

- Les deux exemples de R10b § 4, écrits à la main : A (deux doubles absentes) contre B (trois simples absentes), créneaux de 90 min ; trois groupes de quatre simples, A (deux absentes du même groupe) contre B (une par groupe). Dans le second, B gagne.
- CM partagé compté dans chaque feuille ; leçon sans créneau possible (convention) ; grilles de durées différentes ; leçon sans feuille ; épinglée sans salle.
- Mutants à tuer : D3 avant D4 ; minutes de la position prise au lieu de `d(l)` ; CM compté une fois ; division flottante (deux fractions voisines à grands dénominateurs) ; feuille sans leçon comptée à 0.
- Rapports d'avant identiques hors champ neuf ; `pytest` sur `bench/verifier` et `bench/adapters`, avec les nombres.

Règles : celles de CX-21.
