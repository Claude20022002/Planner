# R10b · Planning partiel et améliorations proposées

3 décembre 2026. Suite de [R10](R10-existence-impossibilite.md), travaux 4 et 5 de la mission. Mêmes étiquettes. Lecture du chef (confirmée) : « quand tout placer est impossible, placer ce qui peut l'être jusqu'à un seuil, et proposer des améliorations ». **Aucune valeur de seuil n'est fixée ici.**

## 4. Planning partiel

**État `partiel`** (proposition). Un ensemble $P\subseteq L$ de séances placées, les autres $L\setminus P$ listées. Sur $P$, **toutes** les règles dures valent 0 : c02, h01 à h12, contraintes déclarées `DUR`. Seule c01 est violée, une fois par séance de $L\setminus P$. Jamais annoncé « faisable » (contrat § 3.1). Le score s'affiche d'abord par le nombre non placé : un planning incomplet noté 0/0/0 passait pour parfait (audit C2) ; c'est le défaut à ne pas recréer, et le champ `n_unplaced` (Q12) le porte au banc.
*Suffit-il ?* Oui pour Q7 : h01 à h03 tiennent sur $P$. Mais deux règles ne sont **pas héréditaires** (une partie d'un $P$ valide peut être invalide) :
- **h12** : si $A$ (campus 1, fin 9 h), $M$ (campus 3, 9 h 10-9 h 20) et $B$ (campus 2, début 9 h 30), avec $\tau_{13}=\tau_{32}=10$ et $\tau_{12}=60$, le trio est valide ; sans $M$, $A$ et $B$ deviennent voisines, écart 30 < 60 (*démontré*). **Avec l'inégalité triangulaire** $\tau_{kk''}\le\tau_{kk'}+\tau_{k'k''}$ (et $\tau_{kk}=0$), h12 est héréditaire : l'écart de $A$ à $B$ vaut au moins $\tau_{13}+\tau_{32}\ge\tau_{12}$ (*démontré*). Le contrat ne l'exige pas (trajets donnés par paire, § 3.2) : question Q24.
- **`EN_MEME_TEMPS`** (`d_ensemble`) : retirer une séance d'un côté laisse l'autre seule, donc fautive. Conséquence : un paquet `EN_MEME_TEMPS` dur se place **en entier ou pas du tout**.
Les autres règles (h01 à h11, `d_plage`, `d_plafond`, `d_repartition`, `JAMAIS_*`) ne lisent que des séances placées et ne font que perdre des fautes quand on en retire une : héréditaires (*démontré*, lecture du contrat § 3.2, § 3.4).

**Formulation** (proposition). Lexicographique : (1) maximiser la part placée selon la définition retenue à Q21 ; (2) puis le coût $C$ du modèle § 4 **sur $P$** ; les séances épinglées sont toujours dans $P$ (c02). Comparer deux partiels par $C$ seul serait faux : moins de séances, moins de fautes souples.
*Définitions de la part placée* (Q21) : (D1) $\lvert P\rvert/\lvert L\rvert$ ; (D2) le pire groupe, $\min_g \lvert P\cap L_g\rvert/\lvert L_g\rvert$ ; (D3) en heures, $\sum_{P}(b-a)/\sum_{L}(b-a)$ ; (D4) D3 par groupe, le pire. Un CM partagé compte dans chacune de ses feuilles. D1 compte une séance double comme une simple ; D1 et D3 peuvent laisser un groupe presque vide ; D2 et D4 l'empêchent, au prix d'un total plus faible. La définition du chef (« au total et par groupe ») demande deux nombres : total et pire groupe. **Décidé (chef, 3 déc., Q21)** : D3 et D4, deux nombres en heures (total et pire groupe) ; la valeur du seuil se choisit après mesure.
*Priorité entre séances* (Q22). **Décidé (chef, 3 déc.)** : toutes égales à l'heure près, épinglées toujours placées ; un ordre (examens, obligatoires, CM) ne s'ajoute que sur décision du chef.

**Borne sur le nombre plaçable** (*démontré*). Pour une ressource $u$, soit $f_u$ le plus grand nombre de ses séances plaçables seules (flot de R10 § 1, exact pour des séances d'un créneau ; sinon $\nu$ du glouton, qui majore) et $\delta_u=\lvert L_u\rvert-f_u$ son déficit. Si les ensembles $L_u$, $u\in D$, sont deux à deux disjoints, $\lvert P\rvert\le\lvert L\rvert-\sum_{u\in D}\delta_u$ : chaque $u$ perd au moins $\delta_u$ séances, toutes différentes. On choisit $D$ glouton (déficits décroissants). Même chose avec une clique $C$ de la condition C (déficit $\lvert C\rvert-\nu(C)$). Borne valable en heures avec les minutes de `compter`.

**Ce que fait le noyau aujourd'hui** (lecture, `698c7a7f`). La construction pose les épinglées, puis place en IFS (`Construction.java:56-77`) en ne gardant que des poses à dur nul (`:146-156`) : son état intermédiaire **est** un partiel au sens ci-dessus. Mais (i) un redémarrage retire toutes les séances non épinglées (`:231-234`, après $\max(250, 6n)$ coups sans progrès, `:72-76`) ; (ii) en cas d'échec, `Noyau` saute recuit et marge (`Noyau.java:47-56`) et l'adaptateur rend `unknown`, sans affectation, avec le seul nombre de restantes au meilleur essai (`bench/kernel/__init__.py:73-77`). Le meilleur partiel est donc **perdu**. Garder le meilleur $P$ et le rendre : question Q25 au coordinateur (code du banc).

## 5. Améliorations proposées

**Liste fermée des leviers** (mission), avec la donnée qu'ils changent et leur monotonie (R10 § 3).

| Levier | Donnée du modèle | Monotone ? |
|---|---|---|
| Salle ajoutée | `salles` (type, équipements, capacité, campus) | oui |
| Créneau ouvert | `creneaux` ; `suivantId` seulement de nul à une valeur | oui, sous cette règle |
| Disponibilité d'un enseignant | un vœu `INDISPONIBLE` retiré (`voeux`) | oui |
| Marge de capacité | `tolerance`, `hard_cap` d'une salle : valeur déjà donnée relevée | oui ; un champ posé neuf, non |
| Partage d'un groupe | `feuilles`, `effectif`, et des leçons en plus | non : plus de séances |
| Séance scindée | une leçon de `longueur` 2 devient deux de 1 | non en général : deux séances à placer |
| Report | une leçon retirée de $L$, ou ses semaines $A(\ell)$ changées | retirée : oui si les règles qui la touchent sont héréditaires (§ 4) ; semaines déplacées : non en général (de nouvelles rencontres) |

**Règle d'honnêteté** (mission), précisée. « **Suffit** » : seulement si un planning complet a été **trouvé** et vérifié avec ce levier. « **Nécessaire** » : seulement si c'est prouvé. Une preuve utile est déjà là : un certificat d'impossibilité (comptage, C, T) qui ne nomme que les ressources $X$ reste valide après tout levier qui ne touche ni les séances de $X$, ni leurs positions, ni leurs salles. Donc « agir sur $X$ est nécessaire » est prouvé, pas un levier précis. Sinon : « **pourrait aider** ».
**Choix du levier montré** : chaque certificat désigne ses ressources ; on ne propose que les leviers qui les touchent ; la quantité s'encadre par la dichotomie de R10 § 3 (« entre 1 et 2 salles de ce type », jamais « 1,4 salle »). **Décidé (chef, 3 déc., Q23)** : ordre de présentation, du moins au plus coûteux : disponibilité d'un enseignant, créneau ouvert, marge de capacité, report, séance scindée, partage d'un groupe, salle ajoutée. Ajout du chef, mot pour mot : « si c'est un problème de disponibilité du personnel ou des ressources il faut pouvoir le signaler et voir si l'on peut trouver un compromis ». Lecture proposée (*hypothèse*, à confirmer) : quand le certificat nomme une indisponibilité (enseignant) ou une ressource occupée (salle), Planner le **signale** en clair (qui, quels créneaux) et propose un compromis à négocier avec la personne (ouvrir tel créneau), sans jamais lever lui-même l'indisponibilité.
