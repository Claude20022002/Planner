# TASK-CX-04 — Corrections de R1 et R2

| | |
|---|---|
| Objectif | Rendre le générateur conforme au service réel, et CP-SAT assez fort pour donner des bornes |
| Agent | Codex |
| Branches | CX-01b : `etude/mot-14-generateur` ; CX-03b : `etude/mot-14-adaptateurs` |
| Contrat | BENCHMARK_CONTRACT.md **v1.1** (§ 2 types et `groupes`, § 3.2 départage) |
| Fichiers permis | `bench/generator/**` (CX-01b), `bench/adapters/**` sauf `timefold/` (CX-03b), fiches |

Commencer chaque branche par `git merge etude/mot-14-banc-solveur` (contrat v1.1).

## CX-01b

1. `enseignementId` et tout identifiant hors `lecons[].id` : **entiers** (le service refuse `"e1000000-2"`, HTTP 400). Test sur les types de toute l'instance.
2. `groupes` : ancêtres **et** descendants des groupes directs. Un CM de promotion liste la promotion, ses groupes de TD et ses feuilles. Test.
3. Plusieurs campus (`n_campus` 2 et 3) : `S1-tight` échoue souvent (« Tension non atteinte : 0.7188 pour 0.8500 »). Faire aboutir, ou prouver l'impossibilité et
   rendre le plafond atteignable par scénario et nombre de campus (tableau dans le rapport).
4. Les instances multi-campus ont au moins une salle de chaque type par campus quand le nombre de salles le permet.

## CX-03b

CP-SAT ne trouve rien en 60 s sur `S1-easy` (28 leçons) : c'est une transcription ligne à ligne de la matrice MILP. Un oracle qui ne trouve pas de solution ne peut pas
juger le solveur. Réécrire `bench/adapters/cpsat/` avec un modèle propre :

1. variables séparées créneau et salle par leçon (booléens `y[l,s]`, `z[l,r]`, pas de produit `x[l,s,r]` global), intervalles et `AddNoOverlap` : par enseignant et par
   feuille sur le temps (durée fixe), par salle avec des intervalles optionnels présents si `z[l,r]` ;
2. règles souples par variables auxiliaires bornées au plus juste (trous : premier et dernier rang par feuille et jour ; jours distincts : un compteur par enseignement
   et jour) ; symétries levées (leçons interchangeables d'un même enseignement ordonnées) ;
3. borne : `ceil(BestObjectiveBound - 1e-6)`, C étant entier ; stratégie et coupes laissées par défaut sauf mesure contraire ;
4. `profile="full"` tenu ; contraintes déclarées toujours refusées ; départage v1.1.

Acceptation : mêmes tests qu'avant, **plus** : solution vérifiée sur S1, S2 et S3 aux trois tensions, graine 1, en 60 s au plus avec 8 fils, et sur S1-easy et S2-easy
avec 1 fil ; borne strictement positive sur S1-easy ; le meilleur objectif de S1-easy est inférieur ou égal à 337 (valeur trouvée par CBC). Tableau objectif, borne,
gap, `t_first` par instance dans le rapport. Si une cellule échoue, le dire avec la cause, sans relâcher le critère.
