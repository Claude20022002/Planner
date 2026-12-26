# TASK-CX-11 — Infaisables que les comptages ne voient pas

| | |
|---|---|
| Objectif | Un corpus d'instances **prouvées** infaisables dont aucune ressource, prise seule, ne déborde : il dira si une preuve plus forte que le comptage se justifie |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-generateur`, `..\travaux-planner\mot-14-generateur` (`git merge etude/mot-14-banc-solveur` d'abord) |
| Fichiers permis | `bench/generator/variants_hard.py`, `bench/generator/variants.py` (raccord), `bench/generator/specs.py` (noms), `bench/generator/tests/`, `docs/sessions/<fiche>` |
| Interdits | tout le reste ; les instances paires d'ITC-2007 restent fermées |

Contexte : nos quatre variantes infaisables sont des tiroirs trop pleins ; un comptage (minutes demandées contre minutes offertes, par famille de salles et leurs unions, enseignant avec ses
indisponibilités, groupe) les prouve toutes.

## À construire : cinq variantes, greffées sur une instance faisable

1. `clique` : des leçons deux à deux en conflit par des ressources **différentes**, plus nombreuses que leurs créneaux communs.
2. `half_day` : des séances de deux créneaux qui tiennent en minutes, pas dans le découpage des demi-journées (parité).
3. `travel` : deux campus, des trajets qui rendent impossibles des enchaînements obligés.
4. `daily_cap` : plafond par jour d'un groupe ou d'un enseignant, minutes hebdomadaires suffisantes.
5. `windows` : salles suffisantes sur la semaine, débordées dans les seules fenêtres communes aux leçons concernées.

## Acceptation

- Chaque instance : **preuve** d'infaisabilité par CP-SAT (statut `INFEASIBLE`, 1 fil, 120 s) **et** un certificat lisible dans `meta` (ressources, leçons, créneaux en cause) que le test revérifie
  par énumération ou raisonnement court, sans solveur.
- Les comptages ci-dessus, récrits dans le test, ne trouvent **rien** ; retirer une seule leçon du certificat rend l'instance faisable (témoin vérifié par `bench.verifier`).
- S1 à S4, trois graines (401 à 403) ; le générateur existant garde ses empreintes (test de non-régression sur dix instances).
- Rapport : tableau variante × taille, temps de preuve CP-SAT, ce que rend le noyau en 10 s (attendu : `unknown`, jamais `feasible`). Bundle comme d'habitude, jamais de push.
