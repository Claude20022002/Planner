% s02 : séances d'un enseignement sur des jours différents.
int: NE; array[1..NE] of set of int: seances;
var int: n_jours = if w_jours = 0 then 0 else sum(e in 1..NE, a, b in seances[e] where a < b)(bool2int(j[a] = j[b])) endif;
