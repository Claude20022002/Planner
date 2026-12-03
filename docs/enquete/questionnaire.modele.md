# Questionnaire de recueil des besoins en planification d'emploi du temps

3 décembre 2026, par le coordinateur, à la demande du chef. **Produit par `generer.py` depuis `questions.json` : corriger la source, jamais ce fichier** (ni `creer_formulaire.gs`).
{{TOTAL}} questions en tout, 34 au plus vues par un répondant (35 permises). Destinataires : responsables de la planification du **supérieur privé** (consigne du chef du 3 déc. : « les questions doivent être tournées supérieur privé »).
Les modules des autres types (université publique, collège et lycée, formation professionnelle) sont **gardés en réserve**, hors du formulaire : `reserve-autres-types.json`. Ils donneront un second formulaire quand le chef le demandera.

Écarts assumés à la consigne : la **ville** n'est pas demandée (elle n'alimente rien) ; **qui valide** est dans le guide d'entretien (la limite de 35 questions) ; les questions qui envoient à une section n'ont pas d'option « Autre »,
Google Forms l'interdit (documentation de `createChoice`) ; le statut n'est pas demandé (privé par construction).

## 1. Questions

Règle d'affichage : la section C2 ne s'ouvre que si les groupes commencent à des dates différentes.

{{TABLEAU}}

## 2. Durée par parcours

Barème : 10 s par question fermée, 30 s par grille, 60 s par question ouverte, plus 60 s d'introduction. Temps de **calcul**, pas de mesure : les grilles E1 et E2 demandent sans doute plus ; le pilote mesure. Le formulaire annonce 12 à 15 minutes.

{{DUREES}}

## 3. Couverture du catalogue

{{COUVERTURE}}

| Famille non prise en compte par le calcul (`PARAMETER_CATALOG.md` § A) | Questions |
|---|---|
| Marge de capacité | D2, D3, D4 |
| Semaines A/B, périodes, calendrier | B1, C3 à C6, P1, P5 |
| Durées libres, plus de deux créneaux | C2 |
| Plafond hebdomadaire, jours de présence | D1 ; jours de présence : guide d'entretien |
| Choix de l'enseignant, **habilitations** | **non couverts** par le formulaire, guide d'entretien (questions 5 et 6) |
| Conflits par élève, options | P4 (options) |
| Stabilité, indisponibilités datées | B3, D5, E1, P3 |
| Pause déjeuner, trous et **équité** des enseignants | D1, E1 ; équité : **non couverte**, guide d'entretien |
| Examens, alternance | P4, P5, C3 |
| Quantités d'équipement, postes | D4 |
| Accessibilité PMR, nettoyage, transport scolaire, salle divisible | **non couverts** : rares en réponse spontanée, sans effet sur le noyau ; G1 (règle oubliée) les capte |

## 4. Introduction, consentement et données

- L'introduction dit l'objet, la durée, le caractère facultatif, l'usage et le contact. I1 demande le consentement ; « Non » envoie le formulaire sans autre question.
- **Aucune adresse demandée** (proposition validée par le chef, 3 déc.) : les volontaires écrivent à l'adresse de contact. Aucune réponse brute n'entre dans le dépôt.
- Responsable : le chef, nommé **dans le script seulement**. Réponses effacées après 12 mois, messages 30 jours ([PROPOSITION_DONNEES.md](PROPOSITION_DONNEES.md), validée le 3 déc.).
- **Non vérifié** : si une déclaration à la [CNDP](https://www.cndp.ma) est nécessaire ; question écrite à envoyer. Hors du Maroc, un autre droit peut s'ajouter (France : RGPD).
- Le compte Google qui crée le formulaire est celui du chef ; il ne figure pas dans le dépôt.

## 5. Plan d'exploitation des réponses

1. **Nettoyage** : supprimer tout nom écrit par mégarde dans les textes, coder les « Autre » ; garder une ligne par réponse avec A1 (rôle) et A4 (type).
2. **Du formulaire au modèle**

| Réponse | Devient | Comment |
|---|---|---|
| D1, D2 colonne 1 « jamais » | contrainte **dure** | part des répondants, par type |
| D1, D2 colonne 2 « on essaie » | contrainte **souple** | drapeau actif, poids ci-dessous |
| D1, D2 colonne 3 | drapeau **coupé** pour ce type | — |
| E1 (rangs) | poids $w_k$ | $w_k \propto$ moyenne de $(6 - \text{rang})$, 0 sans rang ; cohérence contrôlée par E2 |
| D3 | marge $p_r$ | **médiane** par type ; « on ne regarde pas » compté à part |
| D4 | `hard_cap` : sécurité, sièges, postes | parts par type |
| C2 | durées admises, pas de la grille | plus petit pas qui contient 90 % des durées citées |
| C5, C6, P1 | dates par groupe, union ou intersection | parts ; confirme ou corrige la question 5 du plan du calendrier |
| B1, C4 | horizon, modèle A, B ou C | parts par type |
| A3 | échelles S1 à S6 | tranche médiane par type |
| F2 | ressource tendue des instances d'essai | part par type |
| B2, B3, F4 | temps actuels, temps acceptable | médianes par type ; cibles du protocole |

3. **Noyau ou module** : une règle active (dure ou souple) chez **plus de la moitié** des répondants, **et dans au moins deux types d'école (A4) sur trois représentés**, va dans le **noyau** ; sinon dans le **module** du type qui la cite le plus. Une règle dite « jamais » par moins de 20 % reste souple.
4. **Indicateurs** : fréquence de chaque règle (dure, souple, absente) avec son intervalle de Wilson à 95 % ; priorité moyenne ; tolérance de capacité médiane ; temps de planification médian par type ; parts des outils ; « Autre » par thème.
   **En dessous de 8 réponses pour un type, aucun chiffre de type n'est conclu** : liste de cas seulement.
5. **Suite** : chaque règle nouvelle entre d'abord dans `docs/MODELE_MATHEMATIQUE.md`, puis dans le prototype, puis en ticket pour le solveur. La source (« question D1 ») est écrite dans la table de traçabilité.

6. **Envoi réel (chef, 3 déc.) : trois personnes.** Trois réponses sont des **études de cas** : aucune généralisation, aucune fréquence, aucun poids moyen. Par répondant, une fiche anonymisée **hors du dépôt public** (`donnees-terrain`) : profil, processus, règles jamais / on essaie, priorités, difficultés, temps.
   Lecture transversale : règles citées par les trois (candidates au noyau), par un seul (candidates à un module, à confirmer en entretien), **contradictions** (indice qu'un paramètre doit être réglable). Les règles du point 3 (moitié, deux types sur trois) ne s'appliquent qu'à partir de 8 réponses par type.
   Proposé au chef : demander aux trois un **entretien de 30 minutes** et **un emploi du temps anonymisé** ; c'est ce qui permet l'optimisation inverse des poids (`docs/recherche/R2`).

## 6. Guide d'entretien (volontaires, 30 minutes, 11 questions)

1. Racontez la dernière semaine où vous avez construit un emploi du temps, du lundi au vendredi.
2. Qui doit valider, dans quel ordre, et que se passe-t-il si quelqu'un refuse ?
3. Quelle règle avez-vous dû enfreindre récemment, et qui l'a décidé ?
4. Donnez un cas où deux règles se contredisaient. Qu'avez-vous choisi, et pourquoi ?
5. Comment savez-vous qu'un enseignant peut faire un cours (habilitation, diplôme, expérience) ?
6. Comment partagez-vous équitablement les horaires difficiles entre enseignants ?
7. Racontez le changement le plus pénible de l'année : qu'est-ce qui a été déplacé, combien de personnes touchées ?
8. Quand un groupe commence en retard, que se passe-t-il pour les cours communs ? Et quand un vacataire change ses disponibilités en cours de semestre ?
9. Qu'est-ce qu'un bon planning a que le vôtre n'a pas ?
10. Qu'est-ce que vous vérifiez toujours à la main avant de publier ?
11. Si un outil vous proposait un planning, qu'est-ce qui vous ferait lui faire confiance, ou le refuser ?

## 7. Contrôles faits

Relecture sans jargon : aucun des mots « contrainte », « variable », « objectif », « paramètre » dans les questions ni les options (contrôlé par `generer.py`) ; une idée par question, sauf les grilles D1, D2 et E2, où chaque ligne est une idée. `generer.py` échoue si un parcours dépasse 35 questions ou 15 minutes, si une question n'alimente rien,
si plus de quatre questions ouvertes existent, si une famille du catalogue n'est pas couverte, ou si « Autre » est combiné à un saut. `verifier.mjs` rejoue le script avec un faux `FormApp` et suit les parcours.

## 8. Test pilote (avant l'envoi général)

Auprès de deux ou trois personnes, toutes du supérieur privé ; puis trois questions de retour :

1. Combien de temps avez-vous mis, montre en main ?
2. Quelles questions étaient confuses ou sans réponse possible pour vous ?
3. Qu'est-ce que nous avons oublié ?

On envoie ensuite si la durée médiane est de 15 minutes au plus et si aucune question n'est confuse pour deux personnes ; sinon on corrige `questions.json` et on régénère.
