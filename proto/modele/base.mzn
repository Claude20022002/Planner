% Noyau : données, variables et liens. Une leçon prend un créneau de départ c et une salle r (0 : aucune).
% Les domaines sont filtrés à la préparation (proto/donnees.py) : régime, suivant, indisponibilités, type, équipements, limite de capacité, épinglage.
% Écriture « binaire » : y (créneau), z (salle), x (les deux) reliés à c et r par sommes ; les coûts sont linéaires, ce qui donne une vraie relaxation.
include "globals.mzn";

int: L; int: S; int: R; int: K;                 % leçons, créneaux, salles, campus (K compte le campus « non renseigné »)
int: U; int: NG;                                % ressources humaines ; les NG premières sont des feuilles
int: A;                                         % cases : intervalles élémentaires de la semaine, sans chevauchement
set of int: LECONS = 1..L; set of int: JOURS = 1..6; set of int: CASES = 1..A;
array[LECONS] of set of int: creneaux_possibles;
array[LECONS] of set of int: salles_possibles;
array[1..S] of int: jour; array[1..S] of int: rang; array[1..S] of int: debut;   % debut : minutes depuis le début de la semaine
array[LECONS, 1..S] of int: fin;                % fin absolue selon la longueur de la leçon
array[LECONS, 1..S] of set of int: cases;       % cases couvertes par la leçon à ce créneau
array[LECONS] of int: occupes;                  % nombre de créneaux occupés
array[0..R] of 0..K: campus;                    % 0 : pas de salle
array[1..K, 1..K] of int: trajet;               % 0 si un campus n'est pas renseigné
array[1..U] of set of int: de;                  % leçons de chaque ressource
int: plafond_groupe; int: plafond_enseignant;
array[LECONS, 1..S] of int: cout_creneau;       % vœux : w5 éviter − w6 préféré
array[LECONS, 0..R] of int: cout_salle;         % s07 + s08 + s10, poids compris
int: decalage;                                  % w6 × P
int: w_campus; int: w_jours; int: w_cm; int: w_trous; int: w_changement;
bool: h_personnes; bool: h_salles; bool: h_journee; bool: h_trajet;   % drapeaux des familles

array[LECONS, 1..S] of var 0..1: y;
array[LECONS, 0..R] of var 0..1: z;
array[LECONS, 1..S, 0..R] of var 0..1: x;
constraint forall(l in LECONS)(
    forall(s in 1..S where not (s in creneaux_possibles[l]))(y[l, s] = 0) /\ forall(q in 0..R where not (q in salles_possibles[l]))(z[l, q] = 0) /\
    forall(s in 1..S, q in 0..R where not (s in creneaux_possibles[l] /\ q in salles_possibles[l]))(x[l, s, q] = 0) /\
    sum(s in creneaux_possibles[l])(y[l, s]) = 1 /\ sum(q in salles_possibles[l])(z[l, q]) = 1 /\
    forall(s in creneaux_possibles[l])(sum(q in salles_possibles[l])(x[l, s, q]) = y[l, s]) /\
    forall(q in salles_possibles[l])(sum(s in creneaux_possibles[l])(x[l, s, q]) = z[l, q]));

array[LECONS] of var 1..S: c; array[LECONS] of var 0..R: r;       % lecture de la solution
constraint forall(l in LECONS)(c[l] = sum(s in creneaux_possibles[l])(s * y[l, s]) /\ r[l] = sum(q in salles_possibles[l])(q * z[l, q]));
array[LECONS] of var int: st = [sum(s in creneaux_possibles[l])(debut[s] * y[l, s]) | l in LECONS];
array[LECONS, JOURS] of var 0..1: dj;
constraint forall(l in LECONS, d in JOURS)(dj[l, d] = sum(s in creneaux_possibles[l] where jour[s] = d)(y[l, s]));
