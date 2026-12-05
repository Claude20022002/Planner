# MOT-14 · Comptages, extension (plan court)

| | |
|---|---|
| Branche | `feat/mot-14-comptages-fins`, posée sur `feat/mot-14-comptages` (à fusionner après elle) |
| Décision | chef, 3 déc. 2026 : extension à part ; avertir sans bloquer |
| Validé | taille S, ni migration ni sécurité ni blocage : *(coordinateur)*, 3 déc. ; **phrases du § 3 visées** (chef, 3 déc.) |

## 1. Pourquoi

60 problèmes impossibles (CX-11) : les comptages de base n'en voient **aucun**. Trois familles sur cinq (fenêtres, plafond par jour, demi-journées ; 36 cas) se prouvent encore par un comptage.

## 2. Ce que fait le lot

Nouveau fichier pur `generation/timefold/comptagesFins.js`, appelé après `comptages.js`, sur les seules ressources qu'il n'a pas déjà signalées :

| Contrôle | Certain parce que |
|---|---|
| Salles aux heures où les enseignants sont libres | mêmes minutes que le comptage de base, placements privés des indisponibilités (dures) |
| Groupe : heures où ses enseignants sont libres, et plafond du jour | offre du jour = minimum des minutes ouvertes et du plafond, moins ce qui est déjà pris |
| Enseignant : plafond du jour | idem |
| Séances de deux créneaux d'un groupe, d'un enseignant ou d'une famille de salles | un jour loge au plus son plus grand nombre d'intervalles disjoints (ordonnancement d'intervalles, exact) |

Trajets et cliques : **non vus** (il faut raisonner sur les enchaînements, ou sur plusieurs ressources).

## 3. Phrases (visées par le chef, 3 déc.)

- « Salles ({1} salle de type « amphi ») : {5} séances ne vont que là, {7,5} h par semaine pour {6} h **aux heures où leurs enseignants sont libres**. Ajoutez une salle ou ouvrez des créneaux aux enseignants. »
- « Groupe {TD A} : {9} séances, {9} h par semaine pour {8} h **possibles, plafond de la journée et disponibilités des enseignants compris**. Étalez la semaine type ou ouvrez des créneaux. »
- « {Salma Idrissi} : {9} séances, {9} h par semaine pour {8} h **possibles, plafond de la journée compris**. Confiez une partie des cours. »
- « {Groupe TD A} : {3} séances de deux créneaux à placer, la semaine n'en loge que {2}. Ouvrez des demi-journées ou scindez des séances. » (de même pour un enseignant ou une famille de salles)

## 4. Vérification

Tests unitaires, mutants ; contre le banc : 36 cas de CX-11 signalés (fenêtres, plafond, demi-journées), les 24 autres non, et **0 signalement** sur les 144 instances faisables et les 10 réelles.

## 5. Résultat (3 déc.)

8 tests unitaires, 12 mutants tués (quatre avaient survécu : test ajouté). Suite serveur 630 verts avant l'ajout du dernier test (un fichier non chargé, `@aws-sdk` absent du poste) ; intégration de la génération 16 verts.
Contre le banc : **36 sur 60** de CX-11 (fenêtres, plafond, demi-journées : toutes ; cliques et trajets : aucune), 48 sur 48 anciens infaisables et `comp01`, **0 sur 144** faisables. 284 ms au plus.
