% s02 : séances d'un enseignement sur des jours différents ; m(m−1)/2 par jour, enveloppe convexe exacte sur les entiers.
int: NE; array[1..NE] of set of int: seances;
array[1..NE, JOURS] of var 0..L * L: meme_jour;
constraint forall(e in 1..NE, d in JOURS)(let { int: n = card(seances[e]) } in
    if n < 2 \/ w_jours = 0 then meme_jour[e, d] = 0
    else forall(i in 1..n - 1)(meme_jour[e, d] >= i * sum(l in seances[e])(dj[l, d]) - i * (i + 1) div 2) endif);
var int: n_jours = sum(e in 1..NE, d in JOURS)(meme_jour[e, d]);
