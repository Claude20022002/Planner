% s03 : le CM avant les TD et TP du même cours ayant un groupe en commun ; une inversion par paire, posée départ par départ.
int: NC; array[1..NC, 1..2] of int: cm_puis;    % (CM, autre)
array[1..NC] of var 0..1: inverse;
constraint forall(i in 1..NC)(if w_cm = 0 then inverse[i] = 0 else
    forall(t in { debut[s] | s in creneaux_possibles[cm_puis[i, 1]] })(inverse[i] >=
        sum(s in creneaux_possibles[cm_puis[i, 1]] where debut[s] >= t)(y[cm_puis[i, 1], s])
        + sum(s in creneaux_possibles[cm_puis[i, 2]] where debut[s] < t)(y[cm_puis[i, 2], s]) - 1) endif);
var int: n_cm = sum(i in 1..NC)(inverse[i]);
