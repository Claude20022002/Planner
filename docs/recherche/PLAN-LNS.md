# Plan de la LNS par fenêtres (proposition, **sans code**)

3 décembre 2026, chercheur (Claude n° 2), à la demande du coordinateur, qui le présente au chef. Méthode : [R5](R5-metaheuristiques.md) § 2 à § 4 ; réparation : [R3](R3-reoptimisation.md) § 3. Lu dans `bench/kernel/java/` (branche `etude/mot-14-recherche`). **Rien n'est validé** : les étapes, les noms et les options sont des propositions.

## 1. Ce qui existe (*fait*, lecture du code)

| Besoin de la LNS | Dans le noyau | Écart |
|---|---|---|
| Séances qui bougent | `Voisinages.mobiles` = séances non épinglées, calculé une fois (`Voisinages.java:20`) | fixe pour toute l'exécution |
| Partenaires d'un coup | échange : `mobile()` (`:106`) ; Kempe : refuse les épinglées (`:140`, `:156`) ; réaffectation : tout `mobiles` (`:188`) | aucune notion de fenêtre |
| Épinglage | `Lecon.fixe` sert **aussi au score** : c02 compte une épinglée déplacée (`Etat.java:24`, `:57`) | ne pas le réutiliser pour « gelé » |
| Coût par règle | `Score` : un compteur par règle (`score[k]`), coût par `Score.cout` | suffit pour la part de chaque type |
| Coût par objet | `Journee` par (ressource, jour) : trous, campus ; `Voisinages.penalite(l)` par séance (`:60`) | rien par cours (s02, s03) ni par classe de salles |
| Recuit, meilleur témoin | `Recuit.ameliorer` (`Recuit.java:24`), `Execution.conserver` (`Execution.java:43`) | budget global seulement |
| Graine unique | `Execution.hasard` (`SplittableRandom`) | à garder pour rejouer |
| Options | `Noyau` refuse toute option inconnue (`Noyau.java`, `default -> throw`) ; `--ablation` choisit une `Strategie` | bon pour P3 (refus clair) |

## 2. Interfaces à ajouter (noms provisoires)

- **I1 Fenêtre courante.** Un ensemble $L_F$ de séances libres et un marqueur « gelée », **distinct** de `fixe` (sinon c02 compterait les gelées). Une épinglée n'est jamais libre.
- **I2 Voisinage restreint.** `mobiles` devient $L_F$ ; l'échange, la chaîne de Kempe et la réaffectation ne prennent des partenaires que dans $L_F$. Un coup qui toucherait une gelée est **rejeté avant la pose**, comme une collision, et compté comme tel.
- **I3 Coût par objet.** Par feuille et jour (s01, s04, s09 : déjà dans `Journee`) ; par cours (s02, s03 : à ajouter, maintenu par delta ou recalculé à la demande sur le cours) ; par enseignant (s05, s06, h11) ; par classe de capacité (s07, s08, s10).
- **I4 Constructeurs de fenêtres** F1 à F4 (R5 § 2). Entrée : objet tiré, taille $k$. Sortie : $L_F$ de taille $\le k$. Si la fenêtre naturelle dépasse $k$, on garde les $k$ séances au plus fort `penalite`, à égalité par identifiant (déterministe).
- **I5 Boucle LNS**, au-dessus du recuit : tirer le type puis l'objet ; construire $L_F$ ; photographier créneaux et salles ; lancer le recuit restreint avec un budget de $\max(50k$ coups$, 20$ ms$)$ ; garder si $C'\le C$ et si les niveaux dur et moyen ne montent pas, sinon rétablir la photo. Le meilleur global reste tenu par `Execution.conserver`.
- **I6 Arrêt** (R5 § 3) : option de borne connue (`--borne`), compteur de balayages à $k=64$, temps sans gain, budget extérieur.
- **I7 Options** : `--ablation LNS` ; `--lns-types F1,F2,F3,F4` ; `--lns-taille k` (taille fixe, pour l'ablation). Défauts : les quatre types, taille adaptative.

## 3. Étapes, dans l'ordre de codage, chacune avec ses tests

| Étape | Contenu | Test qui doit passer | Mutants à tuer |
|---|---|---|---|
| E1 | I1 sans effet : $L_F$ = toutes les non-épinglées | **même empreinte** qu'avant, à graine égale, sur les instances de `test_noyau.py` | marqueur gelé confondu avec `fixe` (c02 change) |
| E2 | I2 : voisinage restreint | après un recuit sur $L_F$ tiré au hasard, **toute séance hors de $L_F$ est à sa place**, sur S1 à S3, graines 1 à 99 | partenaire d'échange pris hors fenêtre ; Kempe qui tire une gelée ; réaffectation sur tout `mobiles` |
| E3 | justesse des deltas avec des gelées | `--check` (`Controle`) à chaque fenêtre : score incrémental = score recalculé | règle liant libres et gelées oubliée (h11, h12, s04, s09) |
| E4 | I4 : F2 et F4 d'abord, puis F1 et F3 | sur une petite instance écrite à la main : contenu attendu, taille $\le k$, aucune épinglée, même résultat à graine égale | troncature par ordre d'entrée au lieu de `penalite` ; demi-journée prise pour la journée |
| E5 | I3 et le tirage par part de coût | un type de part nulle n'est jamais tiré ; fréquences proportionnelles aux parts (graine fixée, écart borné) | tirage uniforme ; part calculée sur les poids et non sur le coût |
| E6 | I5 : acceptation et taille adaptative | règle de $k$ : 16 → 24 après 10 échecs, bornes 8 et 64 ; égalité acceptée ; refus si le niveau moyen monte | acceptation stricte ($C'<C$) ; borne 64 dépassée ; niveau moyen ignoré |
| E7 | I6 : quatre arrêts | chacun déclenché seul sur une instance faite pour (deux séances triviales de l'audit M1 pour l'arrêt 1) | balayage compté à tout $k$ ; arrêt 3 en temps absolu |
| E8 | I7 et passage au banc | options refusées si inconnues ; `--ablation LNS` lisible par les campagnes | option ignorée en silence |

Chaque étape : tests du noyau relancés (`bench/kernel/test_*.py`), un commit, et l'empreinte sans LNS inchangée (E1 sert de témoin jusqu'au bout).

## 4. Ablations (au banc, après E8 ; R5 § 4)

- Noyau seul contre noyau + LNS, 60 s, appariés, graines de calibration 1 à 99 (jamais 301 à 303 ni les paires scellées) ; S1 et S2 contre l'optimum, S3 contre la borne, privé 300, 800 et 2 000 contre le meilleur connu.
- Chaque type retiré tour à tour (`--lns-types`) ; taille fixe 16 et 64 contre adaptative (`--lns-taille`) ; arrêts 2 et 3 contre budget seul.
- Témoin exact, **au banc seulement** : la même fenêtre résolue par CP-SAT, gelées fixées, pour mesurer ce que le recuit laisse.
- Critère de R5 § 4 : rapport médian sous 0,95, p < 0,01 (rangs signés), aucune perte de faisabilité.

## 5. Ce qui se code d'abord, et pourquoi

1. **E1 à E3** : la restriction et sa justesse servent **aussi** à la réparation de R3 (fenêtres en cases). C'est le socle commun, utile même si la LNS est écartée.
2. **E4 avec F2 et F4** : dans le privé, CM d'abord ($n_3$) et salles font l'essentiel du coût (`MODELE_MATHEMATIQUE.md` § 6).
3. Puis F1, F3, le tirage (E5), l'acceptation (E6), les arrêts (E7).

**Hors du plan** : ALNS (poids appris des opérateurs), conflits autorisés avec poids (Bellio), CP-SAT dans le produit. **Risques** : une fenêtre trop petite ne contient pas de coup améliorant (d'où la taille adaptative) ; le coût par cours maintenu par delta peut ralentir chaque coup, à mesurer avant de le garder (sinon, recalcul à la demande) ; interaction avec `OSCILLE` non étudiée (la LNS part de `FILTRE`).
