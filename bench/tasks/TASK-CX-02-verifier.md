# TASK-CX-02 — Vérificateur indépendant

| | |
|---|---|
| Objectif | Recalculer, sans aucun lien avec le code du solveur, chaque violation et l'objectif d'une solution |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-verificateur`, `..\travaux-planner\mot-14-verificateur` (déjà créés depuis R0) |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.0, § 3 (seule source de la sémantique), § 4, § 5, § 7 |
| Dépend de | rien : indépendant de CX-01 ; ses instances de test sont écrites à la main ou tirées par `hypothesis` |
| Fichiers permis | `bench/verifier/**` (tests compris), `docs/sessions/<fiche>` |
| Fichiers interdits | tout le reste. **Ne lire ni `solver/` ni `backend/services/moteur/`** : l'indépendance est le but |

## Ce qu'il faut construire

1. `verify(instance, solution) -> report` (§ 7), bibliothèque standard seule (pas de numpy), lisible : une fonction par code de règle.
2. Toutes les règles : c01, c02, h01 à h12, s01 à s09, les quatre familles déclarées à leurs trois niveaux, l'objectif C et `P` (§ 3.5).
3. Le détail des violations : pour chaque code, la liste des leçons en cause (`details`, au plus 50 par code), pour les contre-exemples.
4. Entrée malformée : exception nommée et code de sortie 2, jamais un faux « faisable ».
5. `python -m bench.verifier instance.json solution.json` imprime le rapport JSON.

## Tests demandés

- **Cas écrits à la main** pour chaque code : un cas tenu, un cas violé, un cas au bord (égalité au plafond, trajet exactement suffisant,
  pause de 30 min exactement, capacité égale à l'effectif, division entière). Le décompte attendu est calculé dans le test, en commentaire.
- **Tests de mutation du vérificateur** (`bench/verifier/tests/test_mutations.py`) : partir d'une solution sans violation, injecter une
  violation de **chaque** code dur et de c01, c02 ; le code attendu doit apparaître. Puis l'inverse : neutraliser par `monkeypatch` chaque
  fonction de règle et prouver qu'au moins un test échouerait. Le rapport donne le tableau code, mutations injectées, détectées. 100 % exigé.
- **Propriétés** (`hypothesis`) : permuter les listes de l'instance ou de la solution ne change ni les comptes ni C ; renommer les
  identifiants non plus ; ajouter un vœu `EVITER` ne diminue jamais C ; C ≥ 0 toujours ; multiplier tous les poids par k multiplie C par k
  (hors contraintes déclarées).
- **Second calcul** : pour h01, h02, h03, h11, s04 et s09, une seconde écriture naïve (O(n²) ou minute par minute) dans le dossier des tests,
  comparée à la première sur 300 solutions aléatoires.

## Acceptation

```powershell
..\bench-venv\Scripts\python -m pytest bench/verifier -q
```

- 100 % des mutations détectées, tableau à l'appui. Aucun import hors bibliothèque standard dans `bench/verifier` (un test le vérifie).
- Une solution de 2 500 leçons vérifiée en moins de 2 s.
- L'agent principal confrontera ensuite le vérificateur au score natif du solveur (`dur`, `moyen`, `souple`) : tout écart est une erreur de
  la description (§ 3), du vérificateur ou du solveur, à trancher cas par cas. Ne rien ajuster d'avance pour « coller ».

## Rapport

Boîte `sortie\` : commits, chiffres, tableau des mutations, toute ambiguïté trouvée dans le § 3 (la signaler, ne pas la trancher en silence).
