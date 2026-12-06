# MOT-14 · Comptages avant la génération (plan court)

| | |
|---|---|
| Branche | `feat/mot-14-comptages`, depuis `origin/main` |
| Décision | chef, 3 déc. 2026 : « garde OR-Tools hors du produit, porte les comptages » (essai mesuré sur la branche `etude/mot-14-ortools-java`, jamais fusionnée) |
| Validé | taille S, ni migration, ni sécurité, ni changement de ce qui bloque : *(coordinateur)*, 3 déc. ; **phrases du § 3 visées, avertir sans bloquer** (chef, 3 déc.) |

## 1. Ce qui existe, ce qui manque

- `avertissements.js` : indisponibilités d'un enseignant (seulement s'il en a), plafond hebdomadaire. Ne bloque pas.
- `place.js` (MOT-13a) : groupes et salles, **seulement si des plages interdites sont déclarées**. Bloque.
- Manque : une école sans plage interdite peut lancer un calcul impossible à coup sûr (trop de séances pour les amphis, pour un groupe, pour un enseignant, aucune salle assez grande) et ne
  l'apprend que par des séances manquantes. C'est le constat M2 de l'audit ; les 17 cas infaisables du banc sont tous de cette sorte.

## 2. Ce que fait le lot

Nouveau fichier pur `backend/services/generation/timefold/comptages.js`, appelé par `probleme.js` ; ses résultats s'ajoutent aux avertissements, donc au rapport (`a_corriger`).
**Rien n'est bloqué** : la semaine type confond des enseignements de semaines différentes (F-1), un manque « certain » dans la semaine type peut tenir sur le semestre ; et un planning partiel reste utile.

| Contrôle | Certain parce que |
|---|---|
| Séance sans aucune salle (type, capacité, équipement) | règle dure du calcul |
| Séance sans aucun créneau (grille de son régime, deux créneaux qui se suivent, tous ses enseignants libres) | idem ; non répété si l'enseignant est déjà signalé |
| Salles : minutes demandées par les séances qui ne vont **que** dans une famille de salles, contre les minutes de ces salles | condition de Hall, somme sur la semaine |
| Enseignant : minutes demandées contre minutes ouvertes (avec ses indisponibilités si elles comptent) ; non répété si déjà signalé | un enseignant, une séance à la fois |
| Groupe le plus fin : de même | un groupe, une séance à la fois |

Compté au plus large : durée la plus courte possible de chaque séance, intervalles élémentaires (grilles qui se chevauchent comprises) ; les occupations déjà en place **retirent** leur
créneau (une fois, même doublées), elles ne s'ajoutent pas à la demande. On ne dit que la plus petite famille de salles en cause.

## 3. Phrases (visées par le chef, 3 déc.)

- « {Module} ({CM}) : aucune salle {de type « amphi »} d'au moins {120} places{ avec les équipements demandés}. Ajoutez une salle ou revoyez l'effectif. »
- « {Module} ({CM}) : aucun créneau de la semaine type ne convient (grille, ou disponibilités de ses enseignants). Ouvrez des créneaux. »
- « Salles ({2} salles de type « amphi ») : {64} séances ne vont que là, {96} h par semaine pour {90} h ouvertes. Ajoutez une salle, ou assouplissez le type ou l'effectif. »
- « {Salma Idrissi} : {51} séances, {76,5} h par semaine pour {60} h de créneaux{ compte tenu de ses indisponibilités}. Confiez une partie des cours. »
- « Groupe {TD A} : {50} séances, {75} h par semaine pour {60} h de créneaux. Ouvrez des créneaux ou réduisez la semaine type. »

## 4. Vérification

- Tests unitaires par contrôle, avec le cas juste suffisant (rien n'est signalé) et une occupation en double.
- **Contre le banc** (`etude/mot-14-banc-solveur`) : les 17 instances infaisables sont signalées ; **aucun** signalement sur les instances faisables par construction.
- Suite serveur ; test d'intégration de la génération inchangé.

## 5. Résultat (3 déc.)

- 9 tests unitaires, 12 mutants tués (deux avaient survécu au premier jet : tests complétés), 1 test d'intégration ajouté (10 verts dans `generation.test.js`).
- Contre le banc : **48 infaisables sur 48** (quatre variantes, S1 à S4, trois graines) et `comp01` ; **0 signalement sur 144 instances faisables** (synthétiques un et deux campus, supérieur
  privé de 300 à 2 000 étudiants) et sur les 10 autres réelles impaires. 41 ms au plus.
- Limite : tous nos infaisables sont des tiroirs trop pleins. Un problème impossible autrement (conflits croisés, trajets, plafonds par jour) n'est pas vu.
