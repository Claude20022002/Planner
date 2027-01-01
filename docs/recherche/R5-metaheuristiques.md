# R5 · Métaheuristiques et hybrides

3 décembre 2026. Première version par le coordinateur ; § 2 à § 4 par le chercheur (Claude n° 2) : **une** LNS retenue, ses fenêtres, son critère d'arrêt. **Question** : quel hybride maximise la qualité en temps borné **et** répare vite ?

## 1. Littérature et mesures (coordinateur, revu)

| Méthode | Référence | Degré | Chez nous |
|---|---|---|---|
| Recuit à un seul niveau, poids élevé sur le dur, réglé par caractéristiques | Bellio et al. [26] | lu (passages) | noyau : recuit **dans le faisable** ; `etalonnage` |
| ALNS (détruire et réparer) sur CB-CTT, dans un recuit | Kiefer, Hartl, Schnell 2017 [27] ; cité par [14] § 4.3 | *résumé* | non |
| Fix-and-optimize : vainqueur d'ITC-2019 (toutes les meilleures solutions sauf `agh-fal17`) ; 2ᵉ : MIP avec prétraitement ; 3ᵉ : recuit | Ceschia et al. [14] § 4.6 (relu le 3 déc. : **une phrase**, sans détail de méthode) | lu | non |
| Taille de voisinage adaptative dans une recherche à MIP | Lindahl, thèse, § 6.4.4 [5] | lu (table des matières et résumé) | non |
| Voisinage partiel aléatoire, tabou | Nagata 2018 [28] | *résumé* (notice) | non |
| IFS et statistiques de conflits | Müller, Rudová [1] | lu | noyau (construction) |

**Mesures** (*fait*, serveur libre, 32 couples) : `etalonnage` 0,923 de `filtre` (p = 0,001, **à reconfirmer**), `descente` 0,964 et `guide` 0,972 (non significatifs), Kempe close 0,994. Bruit du noyau à l'identique : 4,6 à 16,1 %. Noyau 79 en 10 s contre **72 prouvé** sur S1-easy 1.

## 2. La LNS retenue : fenêtres guidées par le coût, reconstruction par le noyau

Un seul mécanisme pour **améliorer** et pour **réparer** (R3 § 3) : une fenêtre libère $k$ séances et fixe toutes les autres, puis le noyau (recuit à deltas) reconstruit les séances libérées. Tout résultat est valide pour le problème entier, puisque le noyau compte les règles qui lient séances fixes et libres (R3 § 3, point 6). OR-Tools est hors du produit : la reconstruction exacte par CP-SAT ne sert **qu'au banc**, comme témoin.

| Fenêtre | Séances libérées | Termes visés | Pourquoi |
|---|---|---|---|
| F1 feuille × jour (± 1 jour) | celles de la feuille ces jours-là, et celles qui occupent leurs salles aux mêmes cases | s04, s01, s09 | termes par feuille et jour : exacts dans la fenêtre (R4, théorème 1) |
| F2 cours | toutes les séances d'un cours (CM et TD de tous ses groupes) | s03, s02 | s03 et s02 se décident entre séances d'un même cours |
| F3 enseignant × 2 jours | celles de l'enseignant ces jours-là | s05, s06, h11 | vœux et journées de l'enseignant |
| F4 classe de capacité × demi-journée | occupants des salles de même capacité (R1 § 2, [20] § 3.1) | s08, s10, s07 | les salles se permutent dans une classe |

**Choix de la fenêtre** (*hypothèse*). Chaque type est tiré avec une probabilité proportionnelle à la part de ses termes dans le coût courant. L'objet (quelle feuille, quel cours…) est tiré proportionnellement à son propre coût. Dans le privé, où le CM d'abord ($n_3$) et les salles dominent (`MODELE_MATHEMATIQUE.md` § 6), F2 et F4 sortiront le plus souvent. Les tirages dépendent de la graine : une exécution est rejouable.
**Taille** (*hypothèse*, d'après l'idée de [5] § 6.4.4). Départ à $k=16$ (taille des grappes de CX-14). Après 10 fenêtres sans gain, $k\leftarrow\min(1{,}5k,\ 64)$ ; après un gain, $k\leftarrow\max(k/1{,}5,\ 8)$.
**Reconstruction.** Recuit du noyau restreint aux séances libres, parti de l'état courant, avec un budget de $\max(50k\ \text{coups},\ 20\ \text{ms})$. Un résultat est accepté si $C'\le C$ (l'égalité est admise, pour traverser les plateaux) et si les niveaux dur et moyen ne montent pas.

## 3. Critère d'arrêt

La LNS s'arrête au **premier** des quatre événements :

1. $C$ atteint la meilleure borne connue (écart 0) ;
2. **deux balayages sans gain à $k=64$**. Un balayage compte autant de fenêtres qu'il y a d'objets distincts dans les quatre types. On est alors dans un optimum local pour toutes les fenêtres de cette taille, au hasard du recuit près ;
3. aucun gain pendant $\max(5\ \text{s},\ 0{,}3\,t)$, où $t$ est le temps écoulé ;
4. le budget imposé de l'extérieur est épuisé (contrat § 6).

Les seuils de 2 et 3 sont des *hypothèses*. Ils visent le plancher de 5 à 20 s pour deux leçons triviales (audit M1, `PARAMETER_CATALOG.md` l. 105). Une instance facile s'arrête par 1 ou 2, une difficile par 3 ou 4.

## 4. Expérience et décision (rien d'exécuté)

- **Comparaison** : noyau seul contre noyau + LNS, 60 s, appariés par instance (32 couples comme les campagnes actuelles ; graines de calibration 1 à 99, jamais 301 à 303 ni les paires scellées) ; S1 et S2 contre l'optimum, S3 contre la meilleure borne, privé 300, 800 et 2 000 contre le meilleur connu.
- **Ablation** : chaque type de fenêtre retiré tour à tour ; taille fixe contre taille adaptative ; arrêts 2 et 3 contre budget seul (temps gagné, qualité perdue).
- **Témoin exact (banc seulement)** : la même fenêtre résolue par CP-SAT mesure ce que la reconstruction heuristique laisse sur la table.
- **Critère** : la LNS est retenue si le rapport médian $C_{\text{LNS}}/C_{\text{noyau}}$ est sous 0,95 (au-delà du bruit de 4,6 %), avec p < 0,01 (rangs signés), sans perte de faisabilité.
- **Écarté** : ALNS complet tant que la LNS simple n'est pas mesurée. **Après** : conflits autorisés avec poids (Bellio).
