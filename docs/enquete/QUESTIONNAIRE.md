# Questionnaire de recueil des besoins en planification d'emploi du temps

3 décembre 2026, par le coordinateur, à la demande du chef. **Produit par `generer.py` depuis `questions.json` : corriger la source, jamais ce fichier** (ni `creer_formulaire.gs`).
52 questions en tout, 35 au plus vues par un répondant. Destinataires : responsables de la planification, supérieur privé en priorité.

Écarts assumés à la consigne : la **ville** n'est pas demandée (elle n'alimente rien) ; **qui valide** est dans le guide d'entretien (la limite de 35 questions) ; les questions qui envoient à une section n'ont pas d'option « Autre »,
Google Forms l'interdit (documentation de `createChoice`) : A4 a un choix « Autre type d'établissement » qui ouvre une question ; le statut public ou privé n'est demandé que pour le supérieur.

## 1. Questions

Règle d'affichage : après A4, une seule section de module s'ouvre, puis la section B. La section C2 ne s'ouvre que si les groupes commencent à des dates différentes.

| N° | Section | Question (texte exact) | Type Google Forms | Options de réponse | Obligatoire | Condition d'affichage / saut | Élément du modèle alimenté | Exemple d'usage dans le modèle |
|---|---|---|---|---|---|---|---|---|
| I1 | Avant de commencer | Acceptez-vous que vos réponses soient utilisées, sans nom, pour cette étude ? | Choix multiple | Oui, je commence ; Non, je m'arrête ici | oui | « Oui, je commence » → section A<br>« Non, je m'arrête ici » → envoi | branchement | Sans consentement, aucune réponse n'est lue. |
| A1 | Votre établissement | Quel est votre rôle dans la construction de l'emploi du temps ? | Choix multiple | Je le construis ; Je le coordonne ou le valide ; Je saisis ou je corrige ; Je le subis (enseignant, formateur) ; **Autre (préciser)** | non | — | processus / produit | Pondère la réponse : un planificateur décrit le processus, un enseignant décrit l'effet. |
| A2 | Votre établissement | Dans quel pays se trouve votre établissement ? | Choix multiple | Maroc ; Gabon ; République démocratique du Congo ; France ; Sénégal ; Côte d'Ivoire ; Cameroun ; Tunisie ; Belgique ; Canada ; **Autre (préciser)** | non | — | paramètre | Jours fermés et jours de cours par défaut (ensemble J, jours F du calendrier). |
| A3 | Votre établissement | Quelle est, à peu près, la taille de votre établissement ? | Grille à choix multiples | Lignes : Sites ou campus ; Étudiants ou élèves ; Enseignants ou formateurs ; Salles ; Groupes ou classes ; Matières ou modules<br>Colonnes : 1 · 2 à 5 · 6 à 20 · 21 à 50 · 51 à 200 · 201 à 1 000 · 1 001 à 5 000 · Plus de 5 000 | non | — | ensemble / indice | Tailles |K|, |G|, |E|, |R|, |L| : choisit l'échelle d'essai S1 à S6 de son type. |
| A4 | Votre établissement | De quel type est votre établissement ? | Choix multiple | Enseignement supérieur privé ; Université ou supérieur public ; Collège ou lycée ; Formation professionnelle ; Autre type d'établissement | oui | « Enseignement supérieur privé » → section M1<br>« Université ou supérieur public » → section M2<br>« Collège ou lycée » → section M3<br>« Formation professionnelle » → section M4<br>« Autre type d'établissement » → section M5 | branchement | Dit dans quel module va une règle citée par un seul type. |
| M1.1 | Enseignement supérieur privé | Comment un cours est-il décrit au moment de planifier ? | Cases à cocher | Nombre d'heures au total ; Nombre de séances par semaine ; Durée de chaque séance ; Date de début et date de fin ; Semaines précises ; **Autre (préciser)** | oui | si A4 = supérieur privé | structure temporelle | Volume V, nombre de séances par semaine f, dates I(c,g) du calendrier. |
| M1.2 | Enseignement supérieur privé | Quelle part des heures est assurée par des vacataires (intervenants extérieurs) ? | Choix multiple | Moins de 10 % ; 10 à 30 % ; 31 à 60 % ; Plus de 60 % ; Je ne sais pas | non | si A4 = supérieur privé | paramètre | Part des enseignants ouverts seulement sur leurs créneaux déclarés (domaine S_l). |
| M1.3 | Enseignement supérieur privé | Ces situations existent-elles chez vous ? | Grille à choix multiples | Lignes : Un cours en amphi pour plusieurs groupes ; Un groupe coupé en deux pour les TD ou les TP ; Un cours commun à plusieurs filières ; Un groupe qui change de site dans la journée ; Des cours à distance ; Une salle ou un matériel partagé avec un autre établissement<br>Colonnes : Souvent · Parfois · Jamais | non | si A4 = supérieur privé | ensemble / indice | Hiérarchie des groupes et séances communes (feuilles G_l), trajets, salles partagées. |
| M1.4 | Enseignement supérieur privé | Vos étudiants en alternance sont présents selon quel rythme ? | Choix multiple | Pas d'alternance ; Les mêmes jours chaque semaine ; Une semaine sur deux ou sur trois ; Par blocs de plusieurs semaines ; Le rythme change selon la filière ; **Autre (préciser)** | non | si A4 = supérieur privé | structure temporelle | Masques de semaines A(l) non continus. |
| M1.5 | Enseignement supérieur privé | Comment les examens sont-ils planifiés ? | Choix multiple | Dans la même construction que les cours ; À part, sur une période réservée ; Au fil du semestre, à la place d'un cours ; Par quelqu'un d'autre ; **Autre (préciser)** | non | si A4 = supérieur privé | structure temporelle | Décide si les examens entrent dans L (écart F-8). |
| M2.1 | Université ou supérieur public | Comment savez-vous quels étudiants suivent quel cours ? | Choix multiple | Par groupe, fixé d'avance ; Par inscription de chaque étudiant ; Un mélange des deux ; **Autre (préciser)** | oui | si A4 = université publique | ensemble / indice | Conflits par feuille ou par étudiant (écart F-5). |
| M2.2 | Université ou supérieur public | Quand un étudiant a deux cours en même temps, que faites-vous ? | Choix multiple | On déplace un cours ; On demande à l'étudiant de changer de choix ; On accepte le conflit s'il touche peu d'étudiants ; Cela n'arrive pas ; **Autre (préciser)** | non | si A4 = université publique | contrainte souple + poids | Conflit individuel dur, ou souple avec un seuil. |
| M2.3 | Université ou supérieur public | Qui attribue les salles ? | Choix multiple | Un service central ; Chaque département ; Les grandes salles au centre, les autres au département ; **Autre (préciser)** | non | si A4 = université publique | processus / produit | Sous-ensembles R par département, ordre de résolution. |
| M2.4 | Université ou supérieur public | Quand les enseignants-chercheurs ont des jours sans cours, comment cela se règle-t-il ? | Choix multiple | C'est une règle fixe ; On essaie ; Non ; Je ne sais pas | non | si A4 = université publique | contrainte souple + poids | Jours sans cours par enseignant, dur ou souple. |
| M2.5 | Université ou supérieur public | Comment un cours est-il décrit au moment de planifier ? | Cases à cocher | Nombre d'heures au total ; Nombre de séances par semaine ; Date de début et date de fin ; Semaines précises ; **Autre (préciser)** | non | si A4 = université publique | structure temporelle | Volume V et dates I(c,g). |
| M3.1 | Collège ou lycée | L'emploi du temps reste-t-il le même toute l'année ? | Choix multiple | Oui, le même chaque semaine ; Une semaine sur deux est différente ; Il change à chaque trimestre ou semestre ; **Autre (préciser)** | oui | si A4 = collège ou lycée | structure temporelle | Une semaine type, semaines A et B, ou périodes. |
| M3.2 | Collège ou lycée | Avez-vous des cours placés au même moment pour plusieurs classes (langues, options) ? | Choix multiple | Oui, beaucoup ; Oui, quelques-uns ; Non | non | si A4 = collège ou lycée | contrainte dure | Cours alignés (d_ensemble, EN_MEME_TEMPS). |
| M3.3 | Collège ou lycée | Comment les élèves sont-ils répartis dans les langues et les options ? | Choix multiple | Par classe entière ; Par groupes mélangeant plusieurs classes ; Les deux ; **Autre (préciser)** | non | si A4 = collège ou lycée | ensemble / indice | Groupes transversaux, conflits par élève (F-5, F-6). |
| M3.4 | Collège ou lycée | Quelles règles tiennent compte du professeur principal ? | Cases à cocher | Il a plus d'heures avec sa classe ; Il a une heure de vie de classe ; Il voit sa classe en début ou en fin de semaine ; Aucune ; **Autre (préciser)** | non | si A4 = collège ou lycée | contrainte souple + poids | Séance de vie de classe, préférences de placement. |
| M3.5 | Collège ou lycée | Vos heures de demi-groupe doivent-elles être placées ensemble ? | Choix multiple | Oui, les deux moitiés en même temps ; Oui, l'une après l'autre ; Non ; Pas de demi-groupe | non | si A4 = collège ou lycée | contrainte dure | Relation entre séances jumelles (en même temps ou à la suite). |
| M4.1 | Formation professionnelle | Comment vos groupes entrent-ils en formation ? | Choix multiple | Tous en même temps ; Plusieurs entrées dans l'année, à dates fixes ; Entrées à tout moment ; **Autre (préciser)** | oui | si A4 = formation professionnelle | structure temporelle | Dates D_g, nombre de segments du calendrier. |
| M4.2 | Formation professionnelle | Quelle est la durée habituelle d'une séance ? | Choix multiple | 1 à 2 heures ; Une demi-journée ; Une journée entière ; Plusieurs jours à la suite ; **Autre (préciser)** | non | si A4 = formation professionnelle | structure temporelle | Durées d_l au-delà de deux créneaux (écart F-3). |
| M4.3 | Formation professionnelle | Dans un atelier, qu'est-ce qui limite le nombre de personnes ? | Choix multiple | Le nombre de postes ou de machines ; La surface ou la sécurité ; Le nombre de formateurs ; Rien de précis ; **Autre (préciser)** | non | si A4 = formation professionnelle | contrainte dure | Plafond dur de capacité (hard_cap), ressource poste. |
| M4.4 | Formation professionnelle | Comment les périodes en entreprise sont-elles placées ? | Choix multiple | Fixées avant l'emploi du temps ; Placées par l'emploi du temps ; Pas de période en entreprise ; **Autre (préciser)** | non | si A4 = formation professionnelle | structure temporelle | Semaines indisponibles du groupe (données ou variables). |
| M4.5 | Formation professionnelle | Qui choisit le formateur d'un module ? | Choix multiple | Il est connu avant l'emploi du temps ; Plusieurs sont possibles, on choisit en planifiant ; Il est trouvé après ; **Autre (préciser)** | non | si A4 = formation professionnelle | ensemble / indice | Choix de l'enseignant comme variable (écart F-2). |
| M5.1 | Votre type d'établissement | Comment décririez-vous votre établissement en quelques mots ? | Réponse courte | — | non | si A4 = autre type | branchement | Rattache la réponse à un module existant ou en ouvre un. |
| M5.2 | Votre type d'établissement | Parmi ces situations, lesquelles existent chez vous ? | Cases à cocher | Des groupes qui commencent à des dates différentes ; Des intervenants extérieurs ; Des ateliers ou laboratoires ; Un groupe coupé en deux ; Des cours communs à plusieurs groupes ; Des périodes en entreprise ; **Autre (préciser)** | non | si A4 = autre type | ensemble / indice | Dit quels éléments du noyau servent à ce type. |
| B1 | Comment vous faites aujourd'hui | À quelle fréquence construisez-vous un emploi du temps complet ? | Choix multiple | Une fois par an ; Chaque semestre ; Chaque trimestre ; Chaque mois ; Chaque semaine ; **Autre (préciser)** | non | — | structure temporelle | Horizon W du calcul. |
| B2 | Comment vous faites aujourd'hui | Combien de temps cela vous prend-il ? | Grille à choix multiples | Lignes : Avant la rentrée, vous commencez ; Du début à la version finale ; En temps de travail cumulé ; Par mois, à gérer les changements<br>Colonnes : Moins de 2 jours · 3 à 5 jours · 1 à 2 semaines · 3 à 4 semaines · 1 à 2 mois · Plus de 2 mois | non | — | processus / produit | Temps de planification par type ; objectif de temps du produit. |
| B3 | Comment vous faites aujourd'hui | Combien… ? | Grille à choix multiples | Lignes : … de personnes construisent l'emploi du temps ; … de versions avant la version finale ; … de changements par semaine en cours d'année<br>Colonnes : 0 ou 1 · 2 à 3 · 4 à 6 · 7 à 15 · 16 et plus · Je ne sais pas | non | — | processus / produit | Poids de la stabilité, nombre de réoptimisations. |
| B4 | Comment vous faites aujourd'hui | Avec quoi construisez-vous l'emploi du temps ? | Cases à cocher | Papier ou tableau ; Excel ou tableur ; Un logiciel d'emploi du temps ; Un logiciel de gestion de l'école ; **Autre (préciser)** | non | — | processus / produit | Formats d'import ; comparaison avec les outils cités. |
| C1 | Vos horaires et votre calendrier | Quand avez-vous cours ? | Cases à cocher | Du lundi au vendredi, en journée ; Le vendredi avec un horaire aménagé ; Le samedi matin ; Le samedi après-midi ; Le dimanche ; Le soir, après 18 h ; **Autre (préciser)** | non | — | ensemble / indice | Ensembles J et S, régimes de jour et du soir. |
| C2 | Vos horaires et votre calendrier | Combien de temps durent vos séances ? | Cases à cocher | Moins d'une heure ; 1 heure ; 1 heure 30 ; 2 heures ; 3 heures ; Une demi-journée ou plus ; **Autre (préciser)** | oui | — | structure temporelle | Durées d_l et pas de temps de la grille. |
| C3 | Vos horaires et votre calendrier | Vos horaires changent-ils dans ces cas ? | Cases à cocher | Selon le jour ; Selon le niveau ou la filière ; Pendant le Ramadan ; Pendant les examens ; Une semaine sur deux ; Ils ne changent pas ; **Autre (préciser)** | non | — | structure temporelle | Grilles S par régime et par période. |
| C4 | Vos horaires et votre calendrier | Votre emploi du temps est-il… ? | Choix multiple | La même semaine répétée ; Des dates précises, chaque semaine peut différer ; Un mélange des deux | oui | — | structure temporelle | Semaine type, masque de semaines, ou séances datées (modèles A, B, C du plan). |
| C5 | Vos horaires et votre calendrier | Vos groupes commencent-ils les cours en même temps ? | Choix multiple | Oui, tous la même semaine ; Non, avec 1 ou 2 semaines d'écart ; Non, avec 3 à 6 semaines d'écart ; Non, avec plus de 6 semaines d'écart | oui | « Oui, tous la même semaine » → section D<br>« Non, avec 1 ou 2 semaines d'écart » → section C2<br>« Non, avec 3 à 6 semaines d'écart » → section C2<br>« Non, avec plus de 6 semaines d'écart » → section C2 | structure temporelle | Existence des dates D_g et nombre de segments. |
| C6 | Quand un groupe commence plus tard | Si ce groupe partage un cours avec d'autres, que se passe-t-il ? | Choix multiple | On attend qu'il arrive ; On commence sans lui, il rattrape ; On lui fait un cours à part ; Les cours ne sont jamais partagés dans ce cas ; **Autre (préciser)** | non | si C5 = non | structure temporelle | Règle de la séance commune (union ou intersection des semaines, modèle § 5.2). |
| D1 | Vos règles | Personnes et groupes : pour chaque règle, dites si elle s'applique. | Grille à choix multiples | Lignes : Respecter les vœux des enseignants ; Un maximum d'heures par jour pour un enseignant ; Un maximum d'heures par semaine pour un enseignant ; Peu de trous pour les enseignants ; Peu de trous pour les étudiants ou élèves ; Une pause pour déjeuner ; Le temps de trajet entre deux sites<br>Colonnes : On ne l'enfreint jamais · On essaie · Pas chez nous | oui | — | contrainte dure | Colonne 1 : dur (h10 à h12, plafond hebdomadaire) ; colonne 2 : souple (s04, s05), poids tiré de E1 ; colonne 3 : drapeau coupé. |
| D2 | Vos règles | Salles et enchaînements : pour chaque règle, dites si elle s'applique. | Grille à choix multiples | Lignes : Une salle du bon type (labo, informatique…) ; Les équipements demandés ; Assez de places pour le groupe ; La même salle pour deux cours qui se suivent ; Le cours magistral avant les TD et TP ; Pas deux fois la même matière dans la journée ; Pas trop d'heures de cours à la suite<br>Colonnes : On ne l'enfreint jamais · On essaie · Pas chez nous | oui | — | contrainte dure | h04 à h06 ; s02, s03, s09 ; d_plafond ; même lecture que D1. |
| D3 | Vos règles | Combien de places en trop acceptez-vous, au plus, pour un groupe dans une salle trop petite ? | Choix multiple | Aucune ; 1 ou 2 ; 3 à 5 ; 6 à 10 ; Plus de 10 ; On ne regarde pas | oui | — | paramètre | Marge p_r et sa médiane par type (modèle § 5.1). |
| D4 | Vos règles | Qu'est-ce qui fixe une limite jamais dépassée dans une salle ? | Cases à cocher | La capacité de sécurité affichée ; Le nombre de sièges ; Le nombre de postes ou de machines ; Rien de précis ; **Autre (préciser)** | non | — | contrainte dure | Plafond dur hard_cap et sa source. |
| D5 | Vos règles | Quand un changement survient en cours d'année, que voulez-vous garder en priorité ? | Choix multiple | Le plus possible de l'emploi du temps existant ; Le meilleur emploi du temps, même s'il change beaucoup ; Cela dépend du nombre de personnes touchées ; **Autre (préciser)** | non | — | contrainte souple + poids | Coût de changement en réoptimisation (constat M4). |
| E1 | Ce qui compte le plus pour vous | Classez les cinq critères les plus importants (1 = le plus important, un seul critère par rang). | Grille à choix multiples, une réponse par colonne | Lignes : Peu de trous pour les étudiants ; Peu de trous pour les enseignants ; Les vœux des enseignants ; Une salle bien adaptée ; Une semaine équilibrée ; Peu de changements d'une semaine à l'autre ; Le coût (heures, salles, déplacements)<br>Colonnes : 1 · 2 · 3 · 4 · 5 | non | — | objectif | Poids w_k : rang moyen converti en poids (plan d'exploitation). |
| E2 | Ce qui compte le plus pour vous | Quand il faut choisir, que gardez-vous ? | Grille à choix multiples | Lignes : Le vœu d'un enseignant (gauche) ou une journée sans trou pour les étudiants (droite) ; La salle idéale (gauche) ou le bon créneau (droite) ; La bonne heure pour un groupe (gauche) ou l'heure stable toute l'année (droite) ; Un cours le soir (gauche) ou un cours reporté (droite) ; Deux matières le même jour (gauche) ou un trou dans la journée (droite)<br>Colonnes : À gauche · À droite · Cela dépend | non | — | contrainte souple + poids | Rapports entre deux poids, contrôle de cohérence de E1. |
| E3 | Ce qui compte le plus pour vous | Qu'est-ce qui fait qu'un emploi du temps est mauvais, à vos yeux ? | Paragraphe | — | non | — | contrainte souple + poids | Découvre les critères absents des listes. |
| F1 | Vos difficultés et vos attentes | Quelles sont vos principales difficultés (trois au plus) ? | Cases à cocher | Les disponibilités arrivent trop tard ; Les effectifs sont inconnus ou changent ; Pas assez de salles adaptées ; Trop de règles qui se contredisent ; Les changements de dernière minute ; Les validations prennent du temps ; Les données sont dispersées ; **Autre (préciser)**<br>3 choix au plus | non | — | processus / produit | Causes de retard, ordre des fonctions du produit. |
| F2 | Vos difficultés et vos attentes | Qu'est-ce qui vous manque le plus ? | Choix multiple | Des salles ; Des enseignants disponibles ; Des équipements ; Des créneaux dans la semaine ; Rien de tout cela ; **Autre (préciser)** | non | — | paramètre | Ressource tendue (rho_rooms, rho_teachers, rho_groups) des instances d'essai. |
| F3 | Vos difficultés et vos attentes | Que devrait faire un outil (quatre choix au plus) ? | Cases à cocher | Proposer un emploi du temps complet ; Recalculer après une absence ; Dire pourquoi c'est impossible ; Essayer « et si… » ; Proposer des moyens (salle, enseignant) ; Publier aux étudiants et aux enseignants ; Exporter vers Excel ou PDF ; **Autre (préciser)**<br>4 choix au plus | non | — | processus / produit | Feuille de route ; explication de l'infaisable ; simulation. |
| F4 | Vos difficultés et vos attentes | Combien de temps accepteriez-vous d'attendre un emploi du temps complet ? | Choix multiple | Moins d'une minute ; 1 à 5 minutes ; 6 à 30 minutes ; Une heure ; Une nuit | non | — | paramètre | Temps cibles du protocole, critère d'arrêt. |
| G1 | Pour finir | Y a-t-il une règle importante que nous n'avons pas demandée ? | Paragraphe | — | non | — | contrainte dure | Découvre les règles absentes du catalogue. |
| G2 | Pour finir | Accepteriez-vous… ? | Cases à cocher | Un entretien de 30 minutes ; De partager un emploi du temps sans nom ; De recevoir la synthèse des réponses | non | — | processus / produit | Volontaires du guide d'entretien ; instances anonymes. |
| G3 | Pour finir | Si oui, à quelle adresse e-mail vous écrire ? | Réponse courte (validation e-mail) | — | non | — | processus / produit | Contact seulement ; séparé des réponses avant l'analyse. |

## 2. Durée par branche

Barème : 10 s par question fermée, 30 s par grille, 60 s par question ouverte, plus 60 s d'introduction. Temps de **calcul**, pas de mesure : les grilles E1 et E2 demandent sans doute plus ; le pilote mesure. Le formulaire annonce 12 à 15 minutes.

| Branche | Questions vues | Fermées | Grilles | Ouvertes | Durée calculée |
|---|---:|---:|---:|---:|---:|
| Supérieur privé | 35 | 25 | 8 | 2 | 11 min 10 |
| Université publique | 35 | 26 | 7 | 2 | 10 min 50 |
| Collège ou lycée | 35 | 26 | 7 | 2 | 10 min 50 |
| Formation professionnelle | 35 | 26 | 7 | 2 | 10 min 50 |
| Autre type | 32 | 23 | 7 | 2 | 10 min 20 |

## 3. Couverture du catalogue

| Famille du catalogue (498 paramètres) | Tronc commun | Modules |
|---|---|---|
| 01 Établissement | A1, A2, A3, A4 | M5.1 |
| 02 Calendrier | A2, B1, C3, C4, C5, C6 | M1.1, M1.4, M2.5, M3.1, M4.1, M4.4 |
| 03 Groupes | A3, C5, C6 | M1.3, M2.1, M2.2, M3.2, M3.3, M3.5, M4.1, M5.2 |
| 04 Matières | A3, C2, D2 | M1.1, M2.5, M3.2, M3.5, M4.2 |
| 05 Enseignants | A3, D1 | M1.2, M2.4, M3.4, M4.5, M5.2 |
| 06 Salles | A3, D2, D3, D4, F2 | M1.3, M2.3, M4.3, M5.2 |
| 07 Horaires | C1, C2, C3, D1 | M4.2 |
| 08 Pédagogie | D2 | M1.4, M3.4, M4.4 |
| 09 Humain | D1, E3 | M2.4 |
| 10 Ressources | D4, F2 | M1.3, M4.3 |
| 11 Réglementation | D4, G1 | M4.3 |
| 12 Logistique | D1 | M1.3, M2.3 |
| 13 Examens | C3 | M1.5 |
| 14 Préférences | D1, D2, E1, E2, E3, G1 | M2.2 |
| 15 Moteur | B1, B2, B3, B4, D5, F1, F3, F4 | — |
| 16 Imprévus | B2, B3, D5, F1, F3 | — |
| 17 Finances | E1 | — |
| 18 Événements | F3 | — |

| Famille non prise en compte par le calcul (`PARAMETER_CATALOG.md` § A) | Questions |
|---|---|
| Marge de capacité | D2, D3, D4 |
| Semaines A/B, périodes, calendrier | B1, C3 à C6, M1.4, M3.1, M4.1, M4.4 |
| Durées libres, plus de deux créneaux | C2, M4.2 |
| Plafond hebdomadaire, jours de présence | D1 ; jours sans cours : M2.4 seulement |
| Choix de l'enseignant, **habilitations** | M4.5 ; habilitations : **non couvertes**, guide d'entretien (peu de répondants savent les dire en formulaire) |
| Conflits par élève, options | M2.1, M2.2, M3.2, M3.3 |
| Stabilité, indisponibilités datées | B3, D5, E1 ; date des disponibilités : guide d'entretien |
| Pause déjeuner, trous et **équité** des enseignants | D1, E1 ; équité : **non couverte**, guide d'entretien |
| Examens, alternance | M1.4, M1.5, C3 |
| Quantités d'équipement, postes | D4, M4.3 |
| Accessibilité PMR, nettoyage, transport scolaire, salle divisible | **non couverts** : rares en réponse spontanée, sans effet sur le noyau ; G1 (règle oubliée) les capte |

## 4. Introduction, consentement et données

- L'introduction dit l'objet, la durée, le caractère facultatif, l'usage et le contact. I1 demande le consentement ; « Non » envoie le formulaire sans autre question.
- Aucune donnée nominative obligatoire ; l'adresse e-mail (G3) est facultative. Elle est **retirée du tableur et rangée à part avant toute analyse**. Aucune réponse brute n'entre dans le dépôt.
- **À faire valider par le chef** : la phrase sur la loi 09-08 (marquée « FORMULATION À VALIDER » dans le script), le responsable du traitement, la durée de conservation (12 mois proposés).
  Non vérifié : si une déclaration à la CNDP est nécessaire, et si le stockage chez Google (hors du Maroc) demande une autorisation ; si des répondants d'autres pays relèvent d'un autre droit (France : RGPD). À demander à la [CNDP](https://www.cndp.ma).
- Le compte Google qui crée le formulaire est celui du chef ; il ne figure pas dans le dépôt.

## 5. Plan d'exploitation des réponses

1. **Nettoyage** : retirer G3 (à part), supprimer tout nom écrit par mégarde dans les textes, coder les « Autre » ; garder une ligne par réponse avec A1 (rôle) et A4 (type).
2. **Du formulaire au modèle**

| Réponse | Devient | Comment |
|---|---|---|
| D1, D2 colonne 1 « jamais » | contrainte **dure** | part des répondants, par type |
| D1, D2 colonne 2 « on essaie » | contrainte **souple** | drapeau actif, poids ci-dessous |
| D1, D2 colonne 3 | drapeau **coupé** pour ce type | — |
| E1 (rangs) | poids $w_k$ | $w_k \propto$ moyenne de $(6 - \text{rang})$, 0 sans rang ; cohérence contrôlée par E2 |
| D3 | marge $p_r$ | **médiane** par type ; « on ne regarde pas » compté à part |
| D4 | `hard_cap` : sécurité, sièges, postes | parts par type |
| C2, M4.2 | durées admises, pas de la grille | plus petit pas qui contient 90 % des durées citées |
| C5, C6, M1.1, M4.1 | dates par groupe, union ou intersection | parts ; confirme ou corrige la question 5 du plan du calendrier |
| B1, C4, M3.1 | horizon, modèle A, B ou C | parts par type |
| A3 | échelles S1 à S6 | tranche médiane par type |
| F2 | ressource tendue des instances d'essai | part par type |
| B2, B3, F4 | temps actuels, temps acceptable | médianes par type ; cibles du protocole |

3. **Noyau ou module** : une règle active (dure ou souple) chez **plus de la moitié** des répondants, **et dans au moins deux types sur trois représentés**, va dans le **noyau** ; sinon dans le **module** du type qui la cite le plus. Une règle dite « jamais » par moins de 20 % reste souple.
4. **Indicateurs** : fréquence de chaque règle (dure, souple, absente) avec son intervalle de Wilson à 95 % ; priorité moyenne ; tolérance de capacité médiane ; temps de planification médian par type ; parts des outils ; « Autre » par thème.
   **En dessous de 8 réponses pour un type, aucun chiffre de type n'est conclu** : liste de cas seulement.
5. **Suite** : chaque règle nouvelle entre d'abord dans `docs/MODELE_MATHEMATIQUE.md`, puis dans le prototype, puis en ticket pour le solveur. La source (« question D1 ») est écrite dans la table de traçabilité.

## 6. Guide d'entretien (volontaires, 30 minutes, 11 questions)

1. Racontez la dernière semaine où vous avez construit un emploi du temps, du lundi au vendredi.
2. Qui doit valider, dans quel ordre, et que se passe-t-il si quelqu'un refuse ?
3. Quelle règle avez-vous dû enfreindre récemment, et qui l'a décidé ?
4. Donnez un cas où deux règles se contredisaient. Qu'avez-vous choisi, et pourquoi ?
5. Comment savez-vous qu'un enseignant peut faire un cours (habilitation, diplôme, expérience) ?
6. Comment partagez-vous équitablement les horaires difficiles entre enseignants ?
7. Racontez le changement le plus pénible de l'année : qu'est-ce qui a été déplacé, combien de personnes touchées ?
8. Quand un groupe commence en retard, que se passe-t-il pour les cours communs ? Et quand les vacataires donnent-ils, puis changent-ils, leurs disponibilités ?
9. Qu'est-ce qu'un bon planning a que le vôtre n'a pas ?
10. Qu'est-ce que vous vérifiez toujours à la main avant de publier ?
11. Si un outil vous proposait un planning, qu'est-ce qui vous ferait lui faire confiance, ou le refuser ?

## 7. Contrôles faits

Relecture sans jargon : aucun des mots « contrainte », « variable », « objectif », « paramètre » dans les questions ni les options (contrôlé par `generer.py`) ; une idée par question, sauf les grilles D1, D2 et E2, où chaque ligne est une idée. `generer.py` échoue si un parcours dépasse 35 questions ou 15 minutes, si une question n'alimente rien,
si plus de quatre questions ouvertes existent, si une famille du catalogue n'est pas couverte, ou si « Autre » est combiné à un saut. `verifier.mjs` rejoue le script avec un faux `FormApp` et suit les parcours.

## 8. Test pilote (avant l'envoi général)

Auprès de deux ou trois personnes, au moins une du supérieur privé ; puis trois questions de retour :

1. Combien de temps avez-vous mis, montre en main ?
2. Quelles questions étaient confuses ou sans réponse possible pour vous ?
3. Qu'est-ce que nous avons oublié ?

On envoie ensuite si la durée médiane est de 15 minutes au plus et si aucune question n'est confuse pour deux personnes ; sinon on corrige `questions.json` et on régénère.
