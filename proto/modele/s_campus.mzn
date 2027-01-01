% s01 : un seul campus par jour et par feuille.
bool: PLUSIEURS = w_campus > 0 /\ K > 1;
array[1..NG, JOURS, 1..K] of var 0..1: vu;
array[1..NG, JOURS] of var 0..max(0, K - 1): trop;
array[LECONS, JOURS, 1..K] of var 0..1: lieu;
constraint forall(l in LECONS, d in JOURS, v in 1..K)(lieu[l, d, v] = if PLUSIEURS then
    sum(s in creneaux_possibles[l], q in salles_possibles[l] where jour[s] = d /\ q > 0 /\ campus[q] = v)(x[l, s, q]) else 0 endif);
constraint forall(u in 1..NG, d in JOURS)(
    if PLUSIEURS then forall(v in 1..K, l in de[u])(vu[u, d, v] >= lieu[l, d, v]) /\ trop[u, d] >= sum(v in 1..K)(vu[u, d, v]) - 1
    else forall(v in 1..K)(vu[u, d, v] = 0) /\ trop[u, d] = 0 endif);
var int: n_campus = sum(u in 1..NG, d in JOURS)(trop[u, d]);
