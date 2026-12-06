% s04 : rangs vides entre le premier et le dernier cours d'une feuille dans la journée. avant[u,d,g] : un cours a commencé au rang g ou plus tôt ; apres : un cours finit au rang g ou plus tard.
% L'étendue du jour est la somme des rangs à la fois « avant » et « après ».
set of int: RANGS = min(rang)..max(rang) + 1;
set of int: TROUABLES = { u | u in 1..NG where w_trous > 0 /\ card(de[u]) > 1 };
array[1..NG, JOURS, RANGS] of var 0..1: avant;
array[1..NG, JOURS, RANGS] of var 0..1: apres;
array[1..NG, JOURS, RANGS] of var 0..1: dedans;
array[1..NG, JOURS] of var 0..card(RANGS): vide;
constraint forall(u in 1..NG, d in JOURS)(if not (u in TROUABLES) then
    forall(g in RANGS)(avant[u, d, g] = 0 /\ apres[u, d, g] = 0 /\ dedans[u, d, g] = 0) /\ vide[u, d] = 0
  else
    forall(g in RANGS, l in de[u])(
        avant[u, d, g] >= sum(s in creneaux_possibles[l] where jour[s] = d /\ rang[s] <= g)(y[l, s]) /\
        apres[u, d, g] >= sum(s in creneaux_possibles[l] where jour[s] = d /\ rang[s] + occupes[l] - 1 >= g)(y[l, s])) /\
    forall(g in RANGS)(dedans[u, d, g] >= avant[u, d, g] + apres[u, d, g] - 1) /\
    vide[u, d] >= sum(g in RANGS)(dedans[u, d, g]) - sum(l in de[u])(occupes[l] * dj[l, d]) endif);
var int: n_trous = sum(u in 1..NG, d in JOURS)(vide[u, d]);
