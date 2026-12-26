% h01 : une salle, une séance à la fois. h04 à h07 sont dans le domaine des salles.
constraint if h_salles then forall(q in 1..R, a in CASES)(
    sum(l in LECONS, s in creneaux_possibles[l] where q in salles_possibles[l] /\ a in cases[l, s])(x[l, s, q]) <= 1) else true endif;
