# Questionnaire de recueil des besoins en planification d'emploi du temps

3 décembre 2026, par le coordinateur, à la demande du chef. **Produit par `generer.py` depuis `questions.json` : corriger la source, jamais ce fichier** (ni `creer_formulaire.gs`).
34 questions en tout, 34 au plus vues par un répondant (35 permises). Destinataires : responsables de la planification du **supérieur privé** (consigne du chef du 3 déc. : « les questions doivent être tournées supérieur privé »).
Les modules des autres types (université publique, collège et lycée, formation professionnelle) sont **gardés en réserve**, hors du formulaire : `reserve-autres-types.json`. Ils donneront un second formulaire quand le chef le demandera.

Écarts assumés à la consigne : la **ville** n'est pas demandée (elle n'alimente rien) ; **qui valide** est dans le guide d'entretien (la limite de 35 questions) ; les questions qui envoient à une section n'ont pas d'option « Autre »,
Google Forms l'interdit (documentation de `createChoice`) ; le statut n'est pas demandé (privé par construction).

## 1. Questions

Règle d'affichage : la section C2 ne s'ouvre que si les groupes commencent à des dates différentes.

| N° | Section | Question (texte exact) | Type Google Forms | Options de réponse | Obligatoire | Condition d'affichage / saut | Élément du modèle alimenté | Exemple d'usage dans le modèle |
|---|---|---|---|---|---|---|---|---|
| I1 | Avant de commencer | J'ai lu ce qui précède et j'accepte que mes réponses soient utilisées pour cette étude. | Choix multiple | Oui, je commence ; Non, je m'arrête ici | oui | « Oui, je commence » → section A<br>« Non, je m'arrête ici » → envoi | branchement | Sans consentement, aucune réponse n'est lue. |
| A1 | Votre établissement | Quel est votre rôle dans la construction de l'emploi du temps ? | Choix multiple | Je construis l'emploi du temps ; Je le coordonne ou le valide (direction des études, responsable de filière) ; Je saisis ou je corrige (scolarité) ; J'enseigne ; **Autre (préciser)** | non | — | processus / produit | Pondère la réponse : un planificateur décrit le processus, un enseignant décrit l'effet. |
| A2 | Votre établissement | Dans quel pays se trouve votre établissement ? | Choix multiple | Maroc ; Gabon ; République démocratique du Congo ; France ; Sénégal ; Côte d'Ivoire ; Cameroun ; Tunisie ; Belgique ; Canada ; **Autre (préciser)** | non | — | paramètre | Jours fermés et jours de cours par défaut (ensemble J, jours F du calendrier). |
| A3 | Votre établissement | Quelle est, à peu près, la taille de votre établissement ? | Grille à choix multiples | Lignes : Campus ou sites ; Étudiants ; Enseignants permanents et vacataires ; Salles ; Groupes (promotions, TD, TP) ; Modules par semestre<br>Colonnes : 1 · 2 à 5 · 6 à 20 · 21 à 50 · 51 à 200 · 201 à 1 000 · 1 001 à 5 000 · Plus de 5 000 | non | — | ensemble / indice | Tailles |K|, |G|, |E|, |R|, |L| : choisit l'échelle d'essai S1 à S6 de son type. |
| A4 | Votre établissement | De quel type est votre établissement supérieur privé ? | Choix multiple | École de commerce ou de gestion ; École d'ingénieurs ; Université privée ; Institut ou école spécialisée (santé, art, informatique…) ; BTS, licence professionnelle ou équivalent ; Plusieurs de ces types ; **Autre (préciser)** | oui | — | branchement | Dit dans quel module va une règle citée par un seul type d'école. |
| P1 | Vos cours, vos groupes, vos intervenants | Comment un module est-il décrit au moment de planifier ? | Cases à cocher | Nombre d'heures au total ; Nombre de séances par semaine ; Durée de chaque séance ; Date de début et date de fin ; Semaines précises ; **Autre (préciser)** | oui | — | structure temporelle | Volume V, nombre de séances par semaine f, dates I(c,g) du calendrier. |
| P2 | Vos cours, vos groupes, vos intervenants | Quelle part des heures est assurée par des vacataires (intervenants extérieurs) ? | Choix multiple | Moins de 10 % ; 10 à 30 % ; 31 à 60 % ; Plus de 60 % ; Je ne sais pas | non | — | paramètre | Part des enseignants ouverts seulement sur leurs créneaux déclarés (domaine S_l). |
| P3 | Vos cours, vos groupes, vos intervenants | Quand les vacataires donnent-ils leurs disponibilités ? | Choix multiple | Une fois avant le semestre ; Chaque mois ; Chaque semaine ; Au fur et à mesure ; Nous n'avons pas de vacataires ; **Autre (préciser)** | non | — | processus / produit | Fréquence de recalcul, stabilité à prévoir. |
| P4 | Vos cours, vos groupes, vos intervenants | Ces situations existent-elles chez vous ? | Grille à choix multiples | Lignes : Un CM pour plusieurs groupes ou filières ; Un groupe coupé en deux pour les TD ou les TP ; Des étudiants qui choisissent leurs options ; Un groupe qui change de campus dans la journée ; Des cours à distance ; Des cours du soir ou du week-end ; Des examens placés en même temps que les cours ; Une salle ou un matériel partagé avec un autre établissement<br>Colonnes : Souvent · Parfois · Jamais | non | — | ensemble / indice | Hiérarchie des groupes et séances communes, options (conflits par étudiant, F-5), trajets, régimes, examens (F-8). |
| P5 | Vos cours, vos groupes, vos intervenants | Vos étudiants en alternance sont présents selon quel rythme ? | Choix multiple | Pas d'alternance ; Les mêmes jours chaque semaine ; Une semaine sur deux ou sur trois ; Par blocs de plusieurs semaines ; Le rythme change selon la filière ; **Autre (préciser)** | non | — | structure temporelle | Masques de semaines A(l) non continus. |
| B1 | Comment vous faites aujourd'hui | À quelle fréquence construisez-vous un emploi du temps complet ? | Choix multiple | Une fois par an ; Chaque semestre ; Chaque trimestre ; Chaque mois ; Chaque semaine ; **Autre (préciser)** | non | — | structure temporelle | Horizon W du calcul. |
| B2 | Comment vous faites aujourd'hui | Combien de temps cela vous prend-il ? | Grille à choix multiples | Lignes : Avant le début du semestre, vous commencez ; Du début à la version finale ; En temps de travail cumulé ; Par mois, à gérer les changements<br>Colonnes : Moins de 2 jours · 3 à 5 jours · 1 à 2 semaines · 3 à 4 semaines · 1 à 2 mois · Plus de 2 mois | non | — | processus / produit | Temps de planification par type ; objectif de temps du produit. |
| B3 | Comment vous faites aujourd'hui | Combien… ? | Grille à choix multiples | Lignes : … de personnes construisent l'emploi du temps ; … de versions avant la version finale ; … de changements par semaine en cours d'année<br>Colonnes : 0 ou 1 · 2 à 3 · 4 à 6 · 7 à 15 · 16 et plus · Je ne sais pas | non | — | processus / produit | Poids de la stabilité, nombre de réoptimisations. |
| B4 | Comment vous faites aujourd'hui | Avec quoi construisez-vous l'emploi du temps ? | Cases à cocher | Papier ou tableau ; Excel ou tableur ; Un logiciel d'emploi du temps ; Un logiciel de gestion de l'école ; **Autre (préciser)** | non | — | processus / produit | Formats d'import ; comparaison avec les outils cités. |
| C1 | Vos horaires et votre calendrier | Quand vos étudiants ont-ils cours ? | Cases à cocher | Du lundi au vendredi, en journée ; Le vendredi avec un horaire aménagé ; Le samedi matin ; Le samedi après-midi ; Le dimanche ; Le soir, après 18 h ; **Autre (préciser)** | non | — | ensemble / indice | Ensembles J et S, régimes de jour et du soir. |
| C2 | Vos horaires et votre calendrier | Combien de temps durent vos séances ? | Cases à cocher | 1 heure ; 1 heure 30 ; 2 heures ; 3 heures ; Une demi-journée ; Une journée ; **Autre (préciser)** | oui | — | structure temporelle | Durées d_l et pas de temps de la grille. |
| C3 | Vos horaires et votre calendrier | Vos horaires changent-ils dans ces cas ? | Cases à cocher | Selon le jour ; Selon la filière ou l'année d'études ; Pendant le Ramadan ; Pendant les examens ; Une semaine sur deux ; Ils ne changent pas ; **Autre (préciser)** | non | — | structure temporelle | Grilles S par régime et par période. |
| C4 | Vos horaires et votre calendrier | Votre emploi du temps est-il… ? | Choix multiple | La même semaine répétée ; Des dates précises, chaque semaine peut différer ; Un mélange des deux | oui | — | structure temporelle | Semaine type, masque de semaines, ou séances datées (modèles A, B, C du plan). |
| C5 | Vos horaires et votre calendrier | Vos groupes et promotions commencent-ils les cours en même temps ? | Choix multiple | Oui, tous la même semaine ; Non, avec 1 ou 2 semaines d'écart ; Non, avec 3 à 6 semaines d'écart ; Non, avec plus de 6 semaines d'écart | oui | « Oui, tous la même semaine » → section D<br>« Non, avec 1 ou 2 semaines d'écart » → section C2<br>« Non, avec 3 à 6 semaines d'écart » → section C2<br>« Non, avec plus de 6 semaines d'écart » → section C2 | structure temporelle | Existence des dates D_g et nombre de segments. |
| C6 | Quand un groupe commence plus tard (rentrée décalée) | Si ce groupe partage un CM ou un module avec d'autres, que se passe-t-il ? | Choix multiple | On attend qu'il arrive ; On commence sans lui, il rattrape ; On lui fait un cours à part ; Les cours ne sont jamais partagés dans ce cas ; **Autre (préciser)** | non | si C5 = non | structure temporelle | Règle de la séance commune (union ou intersection des semaines, modèle § 5.2). |
| D1 | Vos règles | Personnes et groupes : pour chaque règle, dites si elle s'applique. | Grille à choix multiples | Lignes : Respecter les vœux des enseignants permanents ; Respecter les disponibilités des vacataires ; Un maximum d'heures par jour pour un enseignant ; Un maximum d'heures par semaine pour un enseignant ; Peu de trous pour les enseignants ; Peu de trous pour les étudiants ; Une pause pour déjeuner ; Le temps de trajet entre deux campus<br>Colonnes : On ne l'enfreint jamais · On essaie · Pas chez nous | oui | — | contrainte dure | Colonne 1 : dur (h10 à h12, plafond hebdomadaire) ; colonne 2 : souple (s04, s05), poids tiré de E1 ; colonne 3 : drapeau coupé. |
| D2 | Vos règles | Salles et enchaînements : pour chaque règle, dites si elle s'applique. | Grille à choix multiples | Lignes : Une salle du bon type (amphi, informatique, labo…) ; Les équipements demandés ; Assez de places pour le groupe ; La même salle pour deux cours qui se suivent ; Le CM avant les TD et les TP ; Pas deux séances du même module dans la journée ; Pas trop d'heures de cours à la suite<br>Colonnes : On ne l'enfreint jamais · On essaie · Pas chez nous | oui | — | contrainte dure | h04 à h06 ; s02, s03, s09 ; d_plafond ; même lecture que D1. |
| D3 | Vos règles | Combien de places en trop acceptez-vous, au plus, pour un groupe dans une salle trop petite ? | Choix multiple | Aucune ; 1 ou 2 ; 3 à 5 ; 6 à 10 ; Plus de 10 ; On ne regarde pas | oui | — | paramètre | Marge p_r et sa médiane par type (modèle § 5.1). |
| D4 | Vos règles | Qu'est-ce qui fixe une limite jamais dépassée dans une salle ? | Cases à cocher | La capacité de sécurité affichée ; Le nombre de sièges ; Le nombre de postes ou de machines ; Rien de précis ; **Autre (préciser)** | non | — | contrainte dure | Plafond dur hard_cap et sa source. |
| D5 | Vos règles | Quand un changement survient en cours d'année, que voulez-vous garder en priorité ? | Choix multiple | Le plus possible de l'emploi du temps existant ; Le meilleur emploi du temps, même s'il change beaucoup ; Cela dépend du nombre de personnes touchées ; **Autre (préciser)** | non | — | contrainte souple + poids | Coût de changement en réoptimisation (constat M4). |
| E1 | Ce qui compte le plus pour vous | Classez les cinq critères les plus importants (1 = le plus important, un seul critère par rang). | Grille à choix multiples, une réponse par colonne | Lignes : Peu de trous pour les étudiants ; Peu de trous pour les enseignants ; Les vœux et disponibilités des enseignants ; Une salle bien adaptée ; Une semaine équilibrée ; Peu de changements d'une semaine à l'autre ; Le coût (heures, salles, déplacements)<br>Colonnes : 1 · 2 · 3 · 4 · 5 | non | — | objectif | Poids w_k : rang moyen converti en poids (plan d'exploitation). |
| E2 | Ce qui compte le plus pour vous | Quand il faut choisir, que gardez-vous ? | Grille à choix multiples | Lignes : Le vœu d'un enseignant (gauche) ou une journée sans trou pour les étudiants (droite) ; La disponibilité d'un vacataire (gauche) ou le meilleur créneau du groupe (droite) ; La salle idéale (gauche) ou le bon créneau (droite) ; Un cours le soir ou le samedi (gauche) ou un cours reporté (droite) ; Deux séances du même module le même jour (gauche) ou un trou dans la journée (droite)<br>Colonnes : À gauche · À droite · Cela dépend | non | — | contrainte souple + poids | Rapports entre deux poids, contrôle de cohérence de E1. |
| E3 | Ce qui compte le plus pour vous | Qu'est-ce qui fait qu'un emploi du temps est mauvais, à vos yeux ? | Paragraphe | — | non | — | contrainte souple + poids | Découvre les critères absents des listes. |
| F1 | Vos difficultés et vos attentes | Quelles sont vos principales difficultés (trois au plus) ? | Cases à cocher | Les disponibilités des vacataires arrivent trop tard ; Les effectifs et les inscriptions changent après la rentrée ; Pas assez de salles adaptées ; Trop de règles qui se contredisent ; Les changements de dernière minute ; Les validations prennent du temps ; Les données sont dispersées ; **Autre (préciser)**<br>3 choix au plus | non | — | processus / produit | Causes de retard, ordre des fonctions du produit. |
| F2 | Vos difficultés et vos attentes | Qu'est-ce qui vous manque le plus ? | Choix multiple | Des salles ; Des enseignants disponibles ; Des équipements ; Des créneaux dans la semaine ; Rien de tout cela ; **Autre (préciser)** | non | — | paramètre | Ressource tendue (rho_rooms, rho_teachers, rho_groups) des instances d'essai. |
| F3 | Vos difficultés et vos attentes | Que devrait faire un outil (quatre choix au plus) ? | Cases à cocher | Proposer un emploi du temps complet ; Recalculer après une absence ; Dire pourquoi c'est impossible ; Essayer « et si… » ; Proposer des moyens (salle, enseignant) ; Publier aux étudiants et aux enseignants ; Exporter vers Excel ou PDF ; **Autre (préciser)**<br>4 choix au plus | non | — | processus / produit | Feuille de route ; explication de l'infaisable ; simulation. |
| F4 | Vos difficultés et vos attentes | Combien de temps accepteriez-vous d'attendre un emploi du temps complet ? | Choix multiple | Moins d'une minute ; 1 à 5 minutes ; 6 à 30 minutes ; Une heure ; Une nuit | non | — | paramètre | Temps cibles du protocole, critère d'arrêt. |
| G1 | Pour finir | Y a-t-il une règle importante que nous n'avons pas demandée ? | Paragraphe | — | non | — | contrainte dure | Découvre les règles absentes du catalogue. |
| G2 | Pour finir | Accepteriez-vous… ? (Si oui, écrivez-nous à l'adresse de contact : elle n'est pas demandée ici.) | Cases à cocher | Un entretien de 30 minutes ; De partager un emploi du temps sans nom ; De recevoir la synthèse des réponses | non | — | processus / produit | Volontaires du guide d'entretien ; instances anonymes. |

## 2. Durée par parcours

Barème : 10 s par question fermée, 30 s par grille, 60 s par question ouverte, plus 60 s d'introduction. Temps de **calcul**, pas de mesure : les grilles E1 et E2 demandent sans doute plus ; le pilote mesure. Le formulaire annonce 12 à 15 minutes.

| Parcours | Questions vues | Fermées | Grilles | Ouvertes | Durée calculée |
|---|---:|---:|---:|---:|---:|
| Groupes décalés (section C2 ouverte) | 34 | 24 | 8 | 2 | 11 min 00 |
| Tous la même semaine | 33 | 23 | 8 | 2 | 10 min 50 |

## 3. Couverture du catalogue

| Famille du catalogue (498 paramètres) | Questions |
|---|---|
| 01 Établissement | A1, A2, A3, A4 |
| 02 Calendrier | A2, P1, P5, B1, C3, C4, C5, C6 |
| 03 Groupes | A3, P4, C5, C6 |
| 04 Matières | A3, P1, C2, D2 |
| 05 Enseignants | A3, P2, P3, D1 |
| 06 Salles | A3, P4, D2, D3, D4, F2 |
| 07 Horaires | P4, C1, C2, C3, D1 |
| 08 Pédagogie | P5, D2 |
| 09 Humain | D1, E3 |
| 10 Ressources | P4, D4, F2 |
| 11 Réglementation | D4, G1 |
| 12 Logistique | P4, D1 |
| 13 Examens | P4, C3 |
| 14 Préférences | D1, D2, E1, E2, E3, G1 |
| 15 Moteur | B1, B2, B3, B4, D5, F1, F3, F4 |
| 16 Imprévus | P3, B2, B3, D5, F1, F3 |
| 17 Finances | E1 |
| 18 Événements | F3 |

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
