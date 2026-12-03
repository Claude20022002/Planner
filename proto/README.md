# Prototype de référence (oracle du banc MOT-14)

Modèle : [docs/MODELE_MATHEMATIQUE.md](../docs/MODELE_MATHEMATIQUE.md) et [docs/MODELE_FICHES.md](../docs/MODELE_FICHES.md). Données synthétiques seulement.

**Pourquoi MiniZinc** : une contrainte se lit comme sa formule, les contraintes globales (`disjunctive`) sont natives, et un même modèle se résout avec CP-SAT, Chuffed, Gecode et HiGHS, donc se contrôle lui-même. CPMpy dépendrait des mêmes solveurs sans cette séparation modèle / données.

| Fichier | Rôle |
|---|---|
| `modele/base.mzn` | données, variables, liens |
| `modele/h_*.mzn` | une famille dure par fichier, coupée par son drapeau (`h_personnes`, `h_salles`, `h_journee`, `h_trajet`) |
| `modele/s_*.mzn` | une famille souple par fichier, coupée par un poids nul |
| `modele/planner.mzn` | assemblage et objectif |
| `donnees.py` | instance.v1 vers données JSON ; refus écrits (`Refus`), domaine vide (`SansValeur`) |
| `resoudre.py` | lance MiniZinc, temps imposé de l'extérieur, relit solution, borne et statut |
| `valider.py`, `micro.py` | validation croisée ; résultats ajoutés à `resultats.jsonl`, écarts dans `ECARTS.md` |

**Ajouter une règle** : un fichier `s_x.mzn` (ou `h_x.mzn`) avec sa formule, une ligne `include` et un terme dans `planner.mzn`, ses données dans `donnees.py`, une micro-instance dont l'optimum s'énumère, une ligne dans `MODELE_FICHES.md`.

## Exécuter

```powershell
..\bench-venv\Scripts\python -m proto.valider micro
..\bench-venv\Scripts\python -m proto.micro 40 cp-sat chuffed gecode highs
..\bench-venv\Scripts\python -m proto.valider petites 60
..\bench-venv\Scripts\python -m bench.adapters.proto instance.json --time-limit 60 --threads 1 --seed 1 --profile core
```

MiniZinc 2.10.0 : image Docker officielle (empreinte figée dans `resoudre.py`) sur le poste ; sur le serveur, après la campagne, binaire dans `~/planner-bench` et `PROTO_MINIZINC=<chemin>/minizinc`, sans `sudo`. Solveur de l'adaptateur : `PROTO_SOLVEUR`.

## Limites

Contraintes déclarées refusées (pas de niveau moyen) ; trajet plus long qu'un créneau refusé ; démarrage à chaud refusé ; au-delà de S3 l'oracle rend une solution et une borne, sans optimum. Il partage avec le banc la **sémantique du contrat** : une erreur du contrat leur est commune, seule une lecture du terrain la verrait.

## Serveurs MCP pour solveurs : avis au chef (5 lignes)

1. **Utilité : faible ici.** Nous appelons déjà MiniZinc et CP-SAT directement, avec contrôle et traces.
2. [MCP Solver](https://github.com/szeider/mcp-solver) (MIT, un mainteneur) : le modèle de langage écrit du Python que le serveur **exécute sur la machine** ; le README dit lui-même que le filtre « is not a sandbox » et que le code lit les fichiers. Ne pas installer le paquet PyPI du même nom (README : copie tierce périmée).
3. [MCP-ORTools](https://github.com/Jacck/mcp-ortools) (MIT, 13 commits, liste datée de décembre 2024) : petit, peu maintenu, évaluation des contraintes non lue.
4. **Risque** : exécution locale de code produit, fuite de données si un service hébergé est utilisé. Jamais de données réelles.
5. **Avis : ne pas installer.** Si vous y tenez, dans un conteneur sans réseau ni accès aux dossiers, après relecture du code ; date du dernier commit de MCP Solver : non vérifiée.
