% Assemblage du prototype : un fichier par famille, activable par drapeau (durs) ou par poids nul (souples).
include "base.mzn";
include "h_personnes.mzn"; include "h_salles.mzn"; include "h_journee.mzn"; include "h_trajet.mzn";
include "s_campus.mzn"; include "s_jours.mzn"; include "s_cm.mzn"; include "s_trous.mzn"; include "s_changement.mzn";

var 0..10000000: C;
constraint C = decalage + sum(l in LECONS)(cout_creneau[l, c[l]] + cout_salle[l, r[l]])
    + w_campus * n_campus + w_jours * n_jours + w_cm * n_cm + w_trous * n_trous + w_changement * n_changement;
solve minimize C;
