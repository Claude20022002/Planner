% s03 : le CM avant les TD et TP du même cours ayant un groupe en commun.
int: NC; array[1..NC, 1..2] of int: cm_puis;    % (CM, autre)
var int: n_cm = if w_cm = 0 then 0 else sum(i in 1..NC)(bool2int(st[cm_puis[i, 2]] < st[cm_puis[i, 1]])) endif;
