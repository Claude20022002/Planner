% h02, h03 : un enseignant, une feuille, une séance à la fois (au plus une par case).
constraint if h_personnes then forall(u in 1..U where card(de[u]) > 1, a in CASES)(
    sum(l in de[u], s in creneaux_possibles[l] where a in cases[l, s])(y[l, s]) <= 1) else true endif;
