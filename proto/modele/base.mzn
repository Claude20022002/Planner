% Noyau : données, variables et liens. Une leçon prend un créneau de départ et une salle (0 : aucune).
% Les domaines sont filtrés à la préparation (proto/donnees.py) : régime, suivant, indisponibilités, type, équipements, limite de capacité, épinglage.
include "globals.mzn";

int: L; int: S; int: R; int: K;                 % leçons, créneaux, salles, campus (K compte le campus « non renseigné »)
int: U; int: NG;                                % ressources humaines ; les NG premières sont des feuilles
set of int: LECONS = 1..L; set of int: JOURS = 1..6;
array[LECONS] of set of int: creneaux_possibles;
array[LECONS] of set of int: salles_possibles;
array[1..S] of int: jour; array[1..S] of int: rang; array[1..S] of int: debut;   % debut : minutes depuis le début de la semaine
array[LECONS, 1..S] of int: fin;                % fin absolue selon la longueur de la leçon
array[LECONS, 1..S] of int: duree = array2d(LECONS, 1..S, [fin[l, s] - debut[s] | l in LECONS, s in 1..S]);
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

array[LECONS] of var 1..S: c;
array[LECONS] of var 0..R: r;
array[LECONS] of var int: st = [debut[c[l]] | l in LECONS];
array[LECONS] of var int: en = [fin[l, c[l]] | l in LECONS];
% Durée lue dans la table, jamais « en − st » : la borne d'une différence peut être négative, et CP-SAT rejette alors l'intervalle (proto/ECARTS.md, E1)
array[LECONS] of var int: du = [duree[l, c[l]] | l in LECONS];
array[LECONS] of var 1..6: j = [jour[c[l]] | l in LECONS];
array[LECONS] of var 0..K: k = [campus[r[l]] | l in LECONS];

constraint forall(l in LECONS)(c[l] in creneaux_possibles[l] /\ r[l] in salles_possibles[l]);
