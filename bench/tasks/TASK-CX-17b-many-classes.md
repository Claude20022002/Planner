# TASK-CX-17b · LANCÉE le 3 décembre : plus de 32 classes de semaines

Recette de CX-17 par le coordinateur : 238 tests relancés et réussis. Sur ses 18 mutants, deux **survivent** :

- `ClassesSemaines` : `ouvertes[i] |= 1L << k;` changé en `1 << k` ;
- `ClassesSemaines.Partition.encoder` : `masque |= 1L << i;` changé en `1 << i`.

Le contrat permet 62 semaines (§ 3.7), donc jusqu'à 62 classes pour une ressource ; aucun test ne dépasse 32.

1. Un test à plus de 32 classes (par exemple 40 séances d'un même groupe, une semaine chacune, 40 semaines) confronté au vérificateur et à `--check 1`, avec au moins une règle journalière en faute dans une classe de rang supérieur à 32.
2. Les deux mutants ajoutés à `test_mutations_calendrier.py`, tués par ce test.
3. Rien d'autre : pas de code du noyau, sauf défaut trouvé (alors le dire avant de corriger).

Base : `etude/mot-14-segments` à `da3d2cdd` (dossier `..\mot-14-segments`, déjà avancé au bundle). Fichiers permis : `bench/kernel/test_*.py`. Rapport et bundle dans `sortie\`, sans push.
