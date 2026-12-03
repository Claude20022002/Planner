# TASK-CX-20 · Voisinage restreint à une fenêtre (LNS, étapes E1 à E3 seulement)

Plan : `docs/recherche/PLAN-LNS.md` (branche `etude/mot-14-recherche`, `562bf90c`), § 2 (I1, I2) et § 3 (E1 à E3). Le chef a validé **E1, E2 et E3** le 3 décembre, rien d'autre : ni constructeurs de fenêtres (E4), ni tirage, ni boucle LNS, ni option de `Noyau`. Toute autre ligne du modèle adaptatif attend son « validé ».

Branche `etude/mot-14-fenetres`, dossier `..\mot-14-fenetres`, base `etude/mot-14-banc-solveur` (CX-18 comprise, CX-16 et CX-17 non comprises : aucun calendrier ici).

## À faire

1. **E1** : ensemble de séances libres, distinct de `Lecon.fixe` (c02 compte une épinglée déplacée, jamais une gelée). Une épinglée n'est jamais libre. Sans fenêtre, tout est comme avant : même consommation du hasard, **même empreinte** à graine égale, pour chaque stratégie de `Strategie`.
2. **E2** : aucun coup ne touche une gelée. À couvrir : le choix de la séance, les partenaires d'échange, les deux Kempe (`kempe` et `suivreChevauchements`), `reaffecter`, et le couplage des salles. Un coup qui toucherait une gelée est rejeté avant la pose et compté (compteur lisible par les tests, sans changer la sortie de `Noyau`). Fenêtre vide : aucun coup, arrêt au budget, aucune exception.
3. **Piège à traiter** : `Recuit.reprendreMeilleur` remet **toutes** les séances sur le meilleur témoin global. Si la fenêtre part d'un état qui n'est pas ce témoin, une gelée bougerait. La restriction doit rester vraie dans ce cas, avec un test qui part d'un état différent du meilleur global. `Execution.conserver` garde le meilleur global comme avant.
4. **E3** : à chaque fenêtre, score incrémental égal au score recalculé (`Controle`), avec des gelées et des libres liées par h11, h12, s04 et s09 : une libre et une gelée partageant la ressource de la règle (contrat § 3) le même jour. Pour h11, s04 et s09, sans contrainte de campus ; pour **h12, deux campus distincts**, pause inférieure au trajet (corrigé le 3 décembre à 22 h 05 : la première rédaction demandait le même campus, où h12 est impossible ; objection de Codex acceptée). L'épreuve se fait sur l'état posé, même durement infaisable, car le recuit ne garde pas un état où h12 est en faute.
5. Appel par un point d'entrée Java de test à part, comme `Deplacements.java` ; `Noyau.main` ne reçoit aucune option.

## Épreuves

- E1 : empreintes identiques à la base sur les instances de `test_noyau.py`, pour `FILTRE` et chaque autre stratégie.
- E2 : fenêtres tirées au hasard (5 %, 25 %, 60 % des séances), S1 à S3, graines 1 à 99 : toute gelée à sa place, vérificateur Python compris (`bench/verifier`), et au moins une libre a bougé dans une part des cas que le rapport donne. `--check 1` sur un sous-ensemble court.
- Mutants à mettre dans un fichier à créer, `bench/kernel/test_mutations_fenetres.py` (aucun n'existe à cette base), et à tuer : marqueur gelé confondu avec `fixe` ; partenaire d'échange pris hors fenêtre ; `kempe` qui prend une gelée ; `suivreChevauchements` qui prend une gelée ; `reaffecter` sur tout `mobiles` ; reprise du meilleur global complet dans une fenêtre ; une règle liant libres et gelées oubliée dans le delta, chacune de h11, h12, s04, s09. Dire lesquels survivent, sans les cacher.
- Débit sans fenêtre, 600 000 coups, privé 300 et 800, base contre branche, sur votre poste : **indicatif**, sans verdict.
- `pytest` sur `bench/kernel` et `bench/moves`, avec les nombres.

## Règles

Fichiers permis : `bench/kernel/java/`, `bench/kernel/*.py`, `bench/moves/test_*.py` si un test y manque. Fichiers de 300 lignes au plus, rôle en tête, noms en français. Graines 1 à 99 ; **jamais** 301 à 303, jamais les instances paires d'ITC-2007. Si le code contredit le plan : arrêtez-vous et dites-le. Un commit par étape (E1, E2, E3), sans ligne de co-auteur d'un agent. Bundle `..\boites\codex\sortie\2026-12-03-cx-20-fenetres.bundle` et rapport dans le même dossier. Jamais de push.
