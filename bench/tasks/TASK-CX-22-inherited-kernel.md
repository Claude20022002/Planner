# TASK-CX-22 · Fautes héritées, meilleur partiel et arrêt : noyau (E1, seconde moitié)

À lancer **après la recette de CX-21**, même branche. Contrat v1.4, § 3.8. Le vérificateur de CX-21 est le juge : il ne se modifie pas ici ; un désaccord se signale.

## À faire

1. **Épinglées** (B1) : toujours posées, domaine non vide par construction. La construction et le recuit exigent zéro faute **nouvelle**. Les fautes héritées ne dépendent des coups que pour h11 et h12 (une libre change la journée) : en tenir compte dans le delta, pas seulement au départ.
2. **Meilleur partiel** (B2) : garder la meilleure construction (le moins de libres non placées, **comptées après** le retrait des moitiés de paquet et la revérification ci-dessous : R10b § 4, écart a) à travers les redémarrages, et la rendre, avec son nombre. L'ordre de comparaison de deux partiels peut changer avant le lancement (Q37, à confirmer par le chef). Paquet `EN_MEME_TEMPS` dur : entier ou pas du tout. **Juger par `dur()`, pas par `durConstruction()`**, qui tolère une moitié de paquet (`DeltaDeclare.java:27-31` ; objection Q33 de Claude n° 2, acceptée) ; retirer les moitiés, puis **revérifier tout** : h12 n'est pas héréditaire, la table des trajets n'est pas complétée (chef, Q24). Le recuit ne tourne pas sur un partiel dans cette tâche.
3. **Arrêt** (B4) : drapeau lu dans `continuer()` ; arrêt sans progrès facultatif (secondes) ; par défaut, comportement actuel.
4. Export v1.4 (`occupation`, champs absents, salle hors liste) ; adaptateur : `n_unplaced`, `inherited_violations`.

## Épreuves

- Les variantes de CX-21 : tout ce qui se place sans faute nouvelle est placé ; vérificateur d'accord à chaque fois ; score incrémental égal au score recalculé (`Controle`, `--check 1` sur un sous-ensemble).
- **Sans épinglée fautive : empreintes identiques** à la base, chaque stratégie, avec et sans calendrier, fenêtres comprises.
- Instance infaisable par construction : un partiel est rendu, jamais annoncé faisable ; un redémarrage ne le perd pas.
- Paquet `EN_MEME_TEMPS` dur infaisable : le partiel n'en garde aucune moitié, `dur()` nouveau nul, vérificateur d'accord.
- Mutants à tuer : meilleur partiel jugé par `durConstruction()` ; moitié de paquet gardée ; partiel non revérifié après retrait ; héritées de h11 ou de h12 figées au départ ; partiel d'un mauvais redémarrage ; épinglée déplacée ; arrêt ignoré en construction ; recuit lancé sur un partiel.
- Débit sans épinglée, 600 000 et 3 000 000 coups, privé 300 et 800 : indicatif sur le poste, le coordinateur mesure sur le serveur. **Point d'arrêt : plus de 5 % de perte (médiane).**
- `pytest` sur `bench/kernel`, `bench/moves`, `bench/verifier`, avec les nombres.

## Règles

Celles de CX-21 ; fichiers : `bench/kernel/`, `bench/moves/test_*.py`. Un commit par point.
