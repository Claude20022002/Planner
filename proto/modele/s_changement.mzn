% s09 (profil full) : deux cours qui se suivent à 30 min au plus, dans deux salles, sans type imposé.
% Les paires suffisent : aucune séance ne tient entre elles si la plus courte dépasse 30 min (contrôlé par donnees.py).
array[LECONS] of bool: sans_type;
array[LECONS] of var int: en = [sum(s in creneaux_possibles[l])(fin[l, s] * y[l, s]) | l in LECONS];
predicate change(int: a, int: b) = r[a] > 0 /\ r[b] > 0 /\ r[a] != r[b] /\ st[b] - en[a] >= 0 /\ st[b] - en[a] <= 30;
var int: n_changement = if w_changement = 0 then 0 else sum(u in 1..NG, a, b in de[u] where a != b /\ sans_type[a] /\ sans_type[b])(bool2int(change(a, b))) endif;
