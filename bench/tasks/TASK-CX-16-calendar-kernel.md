# TASK-CX-16 · Noyau : calendrier par segments (contrat v1.3)

Confiée à Codex par le coordinateur le 3 décembre 2026. Plan validé par le chef (étape 2). Branche `etude/mot-14-noyau-calendrier`, dossier `..\travaux-planner\mot-14-noyau-calendrier` (déjà créé).

1. **Export N1** : masques, jours fermés, volumes, vœux datés. Le refus actuel de `bench/kernel/export.py` tombe ; `cmParRang` **vrai** reste un refus clair.
2. **Segments** : un segment = un ensemble maximal de semaines où **les mêmes réunions sont actives pour chaque jour** (masques des leçons, des feuilles, des vœux et jours fermés) ; poids = nombre de semaines. Le regroupement se fait dans l'export ou à la lecture, avec sa preuve d'équivalence en commentaire.
3. **Noyau** : conflits statiques filtrés par semaines communes ; compteurs par (ressource, position, segment) et journées par (ressource, jour, segment). h01 à h03 comptent une paire **une fois**, h11 le **maximum** sur les semaines, h12 une paire une fois, s01 s04 s09 la somme pondérée : § 3.7, à l'identique.
   `m01_missing` au niveau moyen, évalué par delta : un déplacement de jour change `|meet(l)|`. Salles : `salleLibre`, couplage, marge finale et Kempe tiennent compte des semaines.
4. **Sans calendrier : identique au bit près** aux empreintes de `test_niveau_moyen.py` (`REFERENCES`) et même vitesse à 5 % près (cinq répétitions alternées, médiane).
5. **Contrôles** : `--check 1` sans écart ; vérificateur d'accord sur les règles et C pour au moins 40 instances (quatre familles × tailles S1, S2, privé 300 × graines), 0 écart ; les instances `calendar_only` résolues, leur version sans calendrier jamais ; relation (a) `C = W × C(v1.2)` sur dix solutions.
6. **Mesure du point d'arrêt** (poste, indicative, refaite sur le serveur par le coordinateur) : évaluations par seconde sur `private-300-tight` et `private-800-medium` (graine 201) avec 1, 2, 4, 8 et 16 segments, même budget ; tableau et rapport à 1 segment. Le plan s'arrête si le noyau perd **plus de la moitié** à 8 segments : dis-le en tête du rapport, sans chercher à l'embellir.

Fichiers permis : `bench/kernel/` (Java, Python, tests), fichiers de 300 lignes au plus. Interdits : tout le reste ; instances ITC-2007 paires, graines 301 à 303.
Mutants à tuer : masque ignoré, jour fermé ignoré, poids de segment oublié, h11 somme au lieu de maximum, volume non mis à jour au changement de jour, couplage qui ignore les semaines.
Acceptation : `..\bench-venv\Scripts\python -m pytest -q bench/kernel --basetemp .local\pt`. Bundle et rapport dans `sortie\`. Ne range que CE message ; aucune ligne de co-auteur.
