# MOT-14 · Questions de la recherche

Questions du chercheur (Claude n° 2) au coordinateur ou au chef. Numérotées, chacune avec une proposition. Les incohérences trouvées hors de `docs/recherche/` et de `docs/MODELE_MATHEMATIQUE.md` s'écrivent ici, jamais dans le fichier en cause.

| N° | Pour | Question | Proposition | État |
|---|---|---|---|---|
| Q1 | chef (produit) | Dans une suite de gestes, par rapport à quoi la réoptimisation mesure-t-elle les changements ($x_0$ de R3) : le **planning publié**, ou le dernier état validé par l'utilisateur ? | Le planning **publié** s'il existe (ce sont ses lecteurs qui subissent les changements), sinon le dernier état validé. C'est la règle de Phillips et al. 2017, § 6.1 : toujours par rapport au planning de départ | ouverte |
| Q2 | chef (produit) | Un changement de salle seule gêne-t-il autant qu'un changement d'heure **après** la publication ? R3 propose $\omega^r=\omega^t/4$ | Deux valeurs : $\omega^r=1$ avant la publication, $\omega^r=2$ après (Phillips et al. § 2 : la salle se change « plus librement » en construction, pas pendant les inscriptions) ; à confirmer par le questionnaire (D5) | ouverte |
| Q3 | coordinateur (contrat) | Le banc de déplacements demande un enregistrement par geste (`move_record` : latence en ms, distance pondérée, front, preuve ou non). C'est un changement de `bench/schemas/` | Schéma à écrire par le coordinateur, d'après R3 § 5 ; rien n'est écrit ici | ouverte |
