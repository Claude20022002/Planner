# R5 · Métaheuristiques et hybrides

3 décembre 2026, première version (coordinateur). **Question** : quel hybride maximise la qualité en temps borné **et** répare vite ?

| Méthode | Référence | Degré | Chez nous |
|---|---|---|---|
| Recuit à un seul niveau, poids élevé sur le dur, réglé par caractéristiques | Bellio et al. [26] | lu (passages) | noyau : recuit **dans le faisable** ; `etalonnage` : température tirée d'un échantillon |
| ALNS : détruire et réparer de grandes parties, opérateurs propres | Kiefer, Hartl, Schnell 2017 [27] | *résumé* | non |
| Fix-and-optimize : vainqueur d'ITC-2019 | Ceschia et al., § 4.6 [14] | lu | non |
| Taille de voisinage adaptative dans une recherche à MIP | Lindahl, thèse, § 6.4.4 [5] | lu (table des matières et résumé) | non |
| Voisinage partiel aléatoire, tabou | Nagata 2018 [28] | *résumé* (notice) | non |
| IFS et statistiques de conflits | Müller, Rudová [1] | lu | noyau (construction) |

**Mesures** (*fait*, serveur libre, 32 couples) : `etalonnage` 0,923 de `filtre` (p = 0,001, critères remplis, **à reconfirmer** : campagne `reconfirm` en cours), `descente` 0,964 et `guide` 0,972 (non significatifs), Kempe close 0,994. Bruit du noyau à l'identique : 4,6 à 16,1 %.
Écart à l'optimum : noyau 79 en 10 s (poste chargé) contre **72 prouvé** sur S1-easy 1 : environ 10 %, une instance.

**Retenu** : garder le recuit à deltas ; LNS sur **fenêtres** (les mêmes que la réparation, R3) : un seul mécanisme pour améliorer et pour réparer. **À tester** : conflits autorisés avec poids (Bellio) ; choix adaptatif des fenêtres. **Écarté** : ALNS complet tant que la LNS simple n'est pas mesurée.
**Expérience** : noyau + LNS fenêtres contre noyau seul, 60 s, S1 à S3 contre optimum, privé contre meilleur connu.
