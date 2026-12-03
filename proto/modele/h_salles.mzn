% h01 : une salle, une séance à la fois. h04 à h07 sont dans le domaine des salles.
constraint if h_salles then forall(a, b in LECONS where a < b /\ card((salles_possibles[a] intersect salles_possibles[b]) diff {0}) > 0)(
    (r[a] = r[b] /\ r[a] > 0) -> (en[a] <= st[b] \/ en[b] <= st[a])) else true endif;
