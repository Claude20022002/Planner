# CX-36 · MOT-14 P3 : outil de mesure de la LNS par fenêtres

Numéro proposé par la session de P3 ; le coordinateur le confirme ou le change.

| | |
|---|---|
| Pour | Codex (§ 5 de l'étude : « tâche CX à écrire ») ; à défaut, une session Claude |
| Branche de mesure | `etude/mot-14-p3-mesure` : le banc de M0 (`etude/mot-14-m0`), plus `feat/mot-14-lns-fenetres`, qui contient P1 (Q16). Elle ne se fusionne pas dans `main`. |
| Plan | étude `mot-14-optimisation-noyau.md`, § 9.1 et 9.4, questions 3, 5, 7, 8 et 10 (visées le 23 déc.) ; fiche courte `docs/conception/moteur-planification/mot-14-lns-fenetres.md` (branche de P3) ; `docs/recherche/PLAN-LNS.md` § 4 et R5 § 4 (branche `etude/mot-14-recherche`) |
| Fichiers à écrire | `bench/runner/p3.py` (calibrage, grille, bras, passages), `bench/runner/p3_rapport.py` (verdict), `bench/tests/test_p3.py` ; dans `bench/kernel/java/NoyauBanc.java`, les options `--lns`, `--lns-types`, `--lns-taille` et `--lns-coups` (calibrage et ablations hors service). Retouche permise : aucune autre, sauf accord du coordinateur. |
| Déjà fait | `bench/adapters/planner_noyau.solve(…, recherches=k, lns=True/False)` transmet `SOLVER_RECHERCHES` et `SOLVER_LNS` au service ; absents, le défaut du service. Dans le noyau, `Lns.Reglage` (types permis, taille de départ, budget minimal d'une fenêtre) et `Lns.alterner(execution, reglage)` servent au banc ; le produit n'en connaît que le défaut. |

## Ce qui est mesuré

1. **Calibrage** (§ 9.4, point 1), au banc du noyau (`NoyauBanc`, sans service), sur les graines **1 à 99** du générateur seulement, jamais sur 201 à 203 ni sur 501 à 503 :
   - taille de départ 8, 16 et 32 ;
   - budget minimal d'une fenêtre 5 000, 20 000 et 50 000 coups ;
   - S1, S2 et S3, privé 300 et 800, 60 s, 1 répétition.

   Le couple retenu est celui de la meilleure médiane de $(C_{LNS}+1)/(C_{noyau}+1)$, écrit dans `calibrage.json` et **commité avant** la grille de développement. S'il diffère des défauts de la fiche (16 ; 20 000), le changement des constantes de `Lns` est une retouche de P3, soumise au coordinateur, puis l'image est reconstruite.
2. **Deux bras du même service** pour la grille et la confirmation : la même image, construite depuis cette branche (`planner-solver:p3`), avec `SOLVER_MOTEUR=noyau`, `SOLVER_RECHERCHES=1` et les limites `vps` (1,5 CPU, 640 Mio, question 3), pour un budget de 60 s. La seule différence entre les bras :
   - **avant** : `lns=False` ;
   - **après** : `lns=True`.
3. **La grille de développement d'E6**, en `core`, graines **201 à 203**, une répétition, plus privé 300, 800 et 2 000 et les paires **impaires** d'ITC-2007 (§ 9.4, point 2). L'ordre des bras alterne d'une instance à l'autre, et chaque calcul a un cœur réservé (`taskset`), comme M0.
4. **Ablations** (§ 9.4, point 2), au banc du noyau, sur la même grille : noyau seul, LNS F2 seul, LNS F4 seul, LNS F2 et F4. Rapportées sans seuil : la part du gain qui revient à chaque type de fenêtre.
5. **Le verdict de la question 8** (R5 § 4), chacun de ses critères rapporté séparément :
   - la médiane appariée de $(C_{après}+1)/(C_{avant}+1)$ est ≤ 0,95 ;
   - le test de Wilcoxon apparié donne p < 0,01 ;
   - aucune perte de faisabilité : chaque instance résolue par le bras « avant » l'est aussi par le bras « après » ;
   - aucune famille au-dessus de 1,02 : la médiane appariée de chaque famille d'instances (synthétiques, supérieur privé, réelles ITC-2007, au sens de `bench.analysis.starts.family`) est ≤ 1,02. Ce critère figure dans la question 8 visée le 23 déc. ; il avait été omis du § 9.4 et de la première version de l'outil, et a été ajouté avant toute mesure ;
   - les sept critères d'E6 tiennent en non-infériorité contre le bras « avant » : complétude, planning utilisable, fautes nouvelles, relais, mémoire, PAR10, et niveau moyen avec le ratio $(C+1)/(C'+1)$.

   **Une faute nouvelle, ou un résultat invalide annoncé faisable, arrête la campagne** (« NON FIABLE ») : la piste est refusée, sans nouvel essai sur les mêmes critères.
6. **La confirmation** sur les graines **501 à 503**, scellées, avec les mêmes critères et 3 répétitions (§ 9.4, point 4). Elle ne se lance qu'après un verdict favorable en développement et l'accord du chef. `e6.instance_de` refuse aujourd'hui ces graines : prévoir un jeu « verdict-p3 » explicite, au lieu de lever le refus.

## Adapter `e6_rapport`

Comme pour CX-35 (P1) :
- clé d'appariement : scénario, graine, profil, variante et répétition ;
- bras : `lns`, à la place du moteur ;
- `stats`, `evaluer` et `par10` repris tels quels si leurs signatures le permettent ;
- sinon, `p3_rapport.py` les importe, **sans modifier `e6_rapport.py`**, pour que le verdict d'E6 reste rejouable. Si CX-35 a déjà écrit un rapport à deux bras du noyau, le reprendre plutôt que de le dupliquer.

## Recette locale (contrôle, pas mesure)

Budgets de 5 s et deux instances, avec `--recette`, seulement quand aucun autre agent ne fait tourner le poste. Arbre propre exigé hors recette. Tests : la grille, l'alternance des bras, le refus des graines 201 à 203 et 501 à 503 pour le calibrage, le refus de la grille sans `calibrage.json`, le refus des graines 501 à 503 hors du jeu de verdict, et le rapport sur des passages fictifs (Wilcoxon sur un cas connu, arrêt sur un « invalide » annoncé faisable).

## Serveur : lancé par le chef ou le coordinateur seulement

Serveur libre ; il faut environ 3 h pour le calibrage (au banc du noyau, deux cœurs), et environ 2 h 30 pour la grille à deux bras, plus les ablations. Les résultats restent hors du dépôt (`travaux-planner\resultats-bench\p3\`). Aucune donnée d'école : la grille est synthétique, ITC-2007 public.

## Activation

Le verdict est rendu au chef. Passer `SOLVER_LNS=oui` en production est sa décision. Retour arrière : `SOLVER_LNS=non`, puis recréer le seul conteneur du solveur.
