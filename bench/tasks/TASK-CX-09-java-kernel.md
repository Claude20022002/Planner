# TASK-CX-09 — Noyau de recherche en Java (prototype)

| | |
|---|---|
| Objectif | Un noyau rapide, sans dépendance, qui trouve un planning valide (IFS et statistiques de conflits) puis l'améliore (recuit), pour le comparer à Timefold à budget égal |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-noyau`, `..\travaux-planner\mot-14-noyau` (créés depuis `etude/mot-14-banc-solveur`) |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.1 § 3 ; [REFERENCE_SOLVERS_STUDY.md](../../docs/REFERENCE_SOLVERS_STUDY.md) |
| Fichiers permis | `bench/kernel/**` (Java et Python), `docs/sessions/<fiche>` |
| Interdits | `solver/`, `backend/`, tout autre dossier du banc. Aucun code tiers recopié (UniTime est en LGPL : ne pas le lire) |

## Contraintes

- **Java 17 du poste**, `javac` seul, aucune bibliothèque, compatible Java 21. Fichiers de 300 lignes au plus. Un fil par défaut.
- Entrée : un format texte simple écrit par `bench/kernel/export.py` depuis `instance.v1` (entiers séparés par des espaces, sections nommées). Sortie : lignes `leçon créneau salle`.
- Périmètre : profil `core` complet, h01 à h12, s01 à s08, plusieurs campus ; `full` (s09) si simple. Contraintes déclarées : refus clair.
- Déterminisme : même graine et même **nombre de coups** ⇒ même résultat. Une option `--moves` fixe le nombre de coups ; `--seconds` limite le temps.

## Ce qu'il faut construire

1. **Données compactes** : identifiants denses, domaines filtrés, matrice de conflits entre leçons en `long[]` (ressources communes), salles admissibles en bitset, tableaux d'occupation
   (ressource × créneau, salle × créneau).
2. **Delta constant** : poser ou retirer une leçon met à jour chaque terme par compteurs (par ressource et jour : minutes, masque de rangs ; par enseignement et jour ; par feuille, jour et campus).
   **Contrôle** : `--check N` recalcule tout le coût tous les N coups et s'arrête s'il diffère. C'est le test le plus important.
3. **Faisabilité** : construction par difficulté (domaine le plus petit, degré, saturation) puis IFS : choisir une leçon non placée, choisir la valeur qui minimise conflits pondérés par les statistiques
   de conflits (avec vieillissement), expulser ce qui gêne, recommencer ; tirage aléatoire petit ; redémarrage après stagnation.
4. **Amélioration** : recuit sur C en gardant le dur à zéro (ou dur pénalisé adaptatif, à choisir et à mesurer) ; coups : déplacer, échanger, chaîne de Kempe entre deux créneaux, changer de salle,
   réaffecter les salles d'un créneau par couplage ; choix biaisé vers les leçons qui portent une pénalité ; réchauffe.
5. **Adaptateur** `bench/kernel/__init__.py` : `solve(instance, time_limit, threads, seed, profile, warm_start)` → `(run_record, solution)`, `solver = "kernel"`, statut par le vérificateur, évaluations par seconde
   dans `nodes_or_iterations` et `t_search`, trajectoire, `warm_start` accepté.

## Acceptation

```powershell
..\bench-venv\Scripts\python -m pytest bench/kernel -q
```

- `--check 1` vert sur S1 et S2, trois tensions, trois graines, deux campus compris, pendant 20 000 coups chacun ; le coût du noyau égale celui de `bench.verifier` sur toutes les solutions rendues.
- 300 affectations aléatoires : mêmes décomptes, règle par règle, que le vérificateur.
- Évaluations par seconde mesurées sur S3-medium et S4-tight (poste partagé : donner la charge). Cible : 200 000.
- Faisabilité (2 graines de développement, 101 et 102, 60 s, 1 fil) : S3-tight, S4-tight, S5-tight, S6-tight, et comp03, comp05, comp07, comp13, comp17 (instances impaires seulement).
- Coût à 60 s sur les mêmes, et sur S3-easy, S4-easy : tableau brut, sans commentaire triomphal. Références (poste chargé, Timefold corrigé) : S3-easy 163, S4-easy 390, S3-tight 1 412 et 1 399,
  S4-tight aucun, comp03 3 533, comp07 4 641, comp13 3 352, comp17 3 995, comp05 aucun.
- Un seul processus de calcul à la fois.

## Rapport

Commits, tests, tableau, ce qui marche et ce qui ne marche pas, trois pistes suivantes classées par gain attendu. Bundle comme d'habitude, jamais de push.
