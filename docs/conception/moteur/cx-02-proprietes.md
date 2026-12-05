# CX-02 · Stabiliser le test de propriétés du vérificateur

Plan soumis au coordinateur le 5 décembre 2026. Base `349a8b5d`, branche `fix/cx-02-proprietes`.

**Validé** : le coordinateur, 5 déc., 23 h 55 (correctif S, test seul, sans migration). La sortie historique est perdue : la relance de MOT-16a n'a gardé que les dernières lignes. Le contexte désigne le délai : poste à moins de 1 Gio libre, graine non reproductible, trois relances vertes. Si un échec revient après le correctif, sa sortie complète est gardée et le diagnostic reprend.

## Diagnostic

La fiche `docs/sessions/2026-12-05-feat-mot-16a-jeux-publics-5.md` sur `feat/mot-16a-jeux-publics` rapporte 222 réussites et un échec intermittent. Elle donne la graine `190760584096496683925169259459652499722` et décrit quatre relances réussies, dont une avec cette graine. La sortie détaillée de l’échec manque.

- Sur `349a8b5d`, la graine passe et les 20 passages sans graine réussissent. La suite `bench/public bench/field bench/verifier` passe avec 152 tests et 1 862 sous-tests. Sur `731edb01`, révision relue pour MOT-16a, la graine passe également et la même suite réussit avec 223 tests et 1 862 sous-tests. Le dossier `bench/verifier` est identique aux deux révisions.
- Sur le jeu du test, 3 840 permutations conjointes passent. Un calcul manuel confirme les 3 876 couples capacité × multiplicateur, y compris les poids nuls. Les leçons sont faisables, `P = 2`, et un vœu préféré est satisfait. Le coût est `k × (38 + max(0, (capacité − 26) // 10))`. Le vœu `EVITER` ajoute `3 × k`. Tous ces calculs portent sur des entiers.
- Le test laisse actif le délai Hypothesis de 200 ms. Avec Hypothesis 6.170.27, une pause unique de 300 ms, injectée après les assertions à l’appel de `(seed=0, multiplier=0, room_size=25)`, produit `FlakyFailure` avec `DeadlineExceeded`. Hypothesis affiche ce cas, puis le réussit à la reprise (303,79 ms puis 1,93 ms). C’est le cas affiché dans l’expérience provoquée. Le contre-exemple de l’exécution historique reste inconnu.

L’expérience établit une fragilité du test face au temps d’exécution. Les vérifications du jeu n’ont révélé aucun écart de score ou d’affectation. Confirmer la cause de l’incident MOT-16a en retrouvant sa sortie complète. Si elle montre une autre exception, reprendre le diagnostic avant l’implémentation.

## Correction proposée après visa

Dans `bench/verifier/tests/test_properties.py`, appliquer `@settings(deadline=None)` au seul test génératif `check`. Conserver les stratégies et les assertions actuelles, et fixer le cas `(0, 0, 25)` par `@example(seed=0, multiplier=0, room_size=25)`. Ce cas exerce le poids nul et la capacité exactement égale à l’effectif. Si la trace historique donne un autre cas de délai, fixer aussi ce cas. La proposition ne change que le test, donc les valeurs déjà publiées par le banc restent identiques.

## Vérification proposée

Rejouer la pause unique en mémoire sur l’exemple `(0, 0, 25)` pour obtenir un échec avant le changement et une réussite après. Repasser le test avec la graine de MOT-16a, 20 fois sans graine, puis lancer `pytest bench/verifier` avec un `--basetemp` local. Le test de performance existant conserve sa mesure sur 2 500 leçons.

## Reprise

Reprends CX-02 sur `fix/cx-02-proprietes`, dans `..\travaux-planner\cx-02-proprietes`. Lis `AGENTS.md`, ce plan et la boîte du coordinateur. Vérifie la trace historique et le visa avant de coder. Relance les tests avec `..\bench-venv\Scripts\python.exe`. Consigne les résultats et la reprise, puis livre le bundle au coordinateur pour intégration au banc.
