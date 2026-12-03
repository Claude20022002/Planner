% h11 : minutes par jour et par ressource.
constraint if h_journee then forall(u in 1..U, d in JOURS)(
    sum(l in de[u])(du[l] * (j[l] = d)) <= if u <= NG then plafond_groupe else plafond_enseignant endif) else true endif;
