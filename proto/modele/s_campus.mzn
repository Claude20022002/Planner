% s01 : un seul campus par jour et par feuille.
var int: n_campus = if w_campus = 0 then 0 else sum(u in 1..NG, d in JOURS)(
    max(0, sum(x in 1..K)(bool2int(exists(l in de[u])(j[l] = d /\ k[l] = x))) - 1)) endif;
