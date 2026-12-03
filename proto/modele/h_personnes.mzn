% h02, h03 : un enseignant, une feuille, une séance à la fois.
constraint if h_personnes then forall(u in 1..U where card(de[u]) > 1)(
    disjunctive([st[l] | l in de[u]], [du[l] | l in de[u]])) else true endif;
