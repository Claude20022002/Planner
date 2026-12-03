% h12 : temps de trajet entre deux campus, sur toutes les paires d'une ressource.
% Équivalent à la règle sur les voisines tant qu'un trajet est plus court qu'un créneau (contrat § 3.2) ; donnees.py refuse les autres instances.
predicate trop_court(int: a, int: b) = j[a] = j[b] /\ k[a] > 0 /\ k[b] > 0 /\ en[a] <= st[b] /\ st[b] - en[a] < trajet[max(1, k[a]), max(1, k[b])];
constraint if h_trajet /\ exists(x, y in 1..K)(trajet[x, y] > 0) then
    forall(u in 1..U, a, b in de[u] where a != b)(not trop_court(a, b)) else true endif;
