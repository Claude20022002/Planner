# TASK-CX-17 · PRÉPARÉE, NON LANCÉE (décision du chef attendue) : segmentation par ressource

**Ne pas commencer sans un message « feu vert CX-17 » du coordinateur.** CX-16 perd 45 à 52 % de débit à 8 segments sur le serveur (seuil 50 %) et 13,7 % sans calendrier sur `private-800-medium`.

Objectif : même résultat, moins de segments. Pour chaque ressource, les classes de semaines se raffinent **par ses seules séances** (et les jours fermés) ; les vœux datés restent au niveau de la séance et ne créent plus de segment. Journées, trous, campus, plafonds et trajets par (ressource, jour, classe).
Contraintes : sans calendrier, **bit à bit** identique à `3d19840f` et débit à 5 % (cinq paires alternées, médiane des rapports et rapport des médianes rendus **tous les deux**) ; vérificateur : 0 écart sur les 48 instances de CX-16 et sur 40 instances à **dates de groupe réelles** (pas par vœux) ; mutants de CX-16 rejoués.
Base : `etude/mot-14-noyau-calendrier` (`32d94bcb`). Cas de mesure : privé 300 serré, 800 moyen, graine 201, à 1, 2, 4, 8 dates de groupe **par filière**, plus le pire cas par vœux de CX-16.
Fichiers permis : `bench/kernel/`. Rapport et bundle dans `sortie\`.
