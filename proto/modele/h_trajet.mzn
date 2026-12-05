% h12 : temps de trajet, sur toutes les paires d'une ressource : deux positions trop proches et deux campus éloignés ne vont pas ensemble.
% Équivalent à la règle sur les voisines tant qu'un trajet est plus court qu'un créneau (contrat § 3.2) ; donnees.py refuse les autres instances.
int: TMAX = max([trajet[a, b] | a, b in 1..K]);
array[LECONS, 1..S, 1..K] of var 0..1: yk;       % créneau s et campus k
constraint forall(l in LECONS, s in 1..S, v in 1..K)(
    if TMAX = 0 \/ not (s in creneaux_possibles[l]) then yk[l, s, v] = 0
    else yk[l, s, v] = sum(q in salles_possibles[l] where q > 0 /\ campus[q] = v)(x[l, s, q]) endif);
constraint if h_trajet /\ TMAX > 0 then forall(u in 1..U, a, b in de[u] where a != b)(
    forall(s in creneaux_possibles[a], t in creneaux_possibles[b], v, w in 1..K
           where jour[s] = jour[t] /\ fin[a, s] <= debut[t] /\ debut[t] - fin[a, s] < trajet[v, w])(yk[a, s, v] + yk[b, t, w] <= 1)) else true endif;
