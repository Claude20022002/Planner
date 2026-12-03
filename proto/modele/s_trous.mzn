% s04 : rangs vides entre le premier et le dernier cours d'une feuille dans la journée.
int: RANG = max(rang) + 2;
function var int: trous(int: u, int: d) =
    let { var bool: present = exists(l in de[u])(j[l] = d);
          var int: premier = min([if j[l] = d then rang[c[l]] else RANG endif | l in de[u]]);
          var int: dernier = max([if j[l] = d then rang[c[l]] + occupes[l] - 1 else -RANG endif | l in de[u]]);
          var int: somme = sum(l in de[u])(occupes[l] * bool2int(j[l] = d)) }
    in if present then max(0, dernier - premier + 1 - somme) else 0 endif;
var int: n_trous = if w_trous = 0 then 0 else sum(u in 1..NG, d in JOURS where card(de[u]) > 1)(trous(u, d)) endif;
