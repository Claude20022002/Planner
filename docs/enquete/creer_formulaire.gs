/**
 * Crée le questionnaire dans Google Forms. Produit par docs/enquete/generer.py : ne pas modifier à la main.
 *
 * Mode d'emploi, en cinq étapes :
 * 1. Avec le compte Google qui recevra les réponses, ouvrir https://script.google.com puis « Nouveau projet ».
 * 2. Effacer le contenu, coller tout ce fichier, puis écrire votre adresse de contact entre les guillemets de CONTACT.
 *    Cette adresse ne va jamais dans le dépôt, qui est public.
 * 3. Choisir la fonction « creerFormulaire », cliquer « Exécuter », puis accorder l'autorisation demandée (Forms, pour votre compte).
 * 4. Ouvrir « Journal d'exécution » : le lien de modification s'y trouve. Le formulaire est NON PUBLIÉ : relire chaque section et tester les cinq branches.
 * 5. Faire le test pilote (QUESTIONNAIRE.md, § 8), corriger, puis cliquer « Publier » dans Forms et copier le lien de réponse.
 *
 * Méthodes de FormApp vérifiées dans https://developers.google.com/apps-script/reference/forms (3 déc. 2026).
 */
const CONTACT = ""; // exemple : "nom@exemple.org"

const DONNEES = {
 "titre": "Comment construisez-vous vos emplois du temps ?",
 "sections": [
  {
   "id": "INTRO",
   "titre": "Avant de commencer",
   "questions": [
    {
     "n": "I1",
     "t": "Acceptez-vous que vos réponses soient utilisées, sans nom, pour cette étude ?",
     "type": "choix",
     "o": [
      [
       "Oui, je commence",
       "A"
      ],
      [
       "Non, je m'arrête ici",
       "FIN"
      ]
     ],
     "req": true,
     "el": "branchement",
     "us": "Sans consentement, aucune réponse n'est lue.",
     "fam": []
    }
   ]
  },
  {
   "id": "A",
   "titre": "Votre établissement",
   "questions": [
    {
     "n": "A1",
     "t": "Quel est votre rôle dans la construction de l'emploi du temps ?",
     "type": "choix",
     "o": [
      "Je le construis",
      "Je le coordonne ou le valide",
      "Je saisis ou je corrige",
      "Je le subis (enseignant, formateur)"
     ],
     "autre": true,
     "el": "processus / produit",
     "us": "Pondère la réponse : un planificateur décrit le processus, un enseignant décrit l'effet.",
     "fam": [
      "01"
     ]
    },
    {
     "n": "A2",
     "t": "Dans quel pays se trouve votre établissement ?",
     "type": "choix",
     "o": [
      "Maroc",
      "Gabon",
      "République démocratique du Congo",
      "France",
      "Sénégal",
      "Côte d'Ivoire",
      "Cameroun",
      "Tunisie",
      "Belgique",
      "Canada"
     ],
     "autre": true,
     "el": "paramètre",
     "us": "Jours fermés et jours de cours par défaut (ensemble J, jours F du calendrier).",
     "fam": [
      "01",
      "02"
     ]
    },
    {
     "n": "A3",
     "t": "Quelle est, à peu près, la taille de votre établissement ?",
     "type": "grille",
     "lignes": [
      "Sites ou campus",
      "Étudiants ou élèves",
      "Enseignants ou formateurs",
      "Salles",
      "Groupes ou classes",
      "Matières ou modules"
     ],
     "cols": [
      "1",
      "2 à 5",
      "6 à 20",
      "21 à 50",
      "51 à 200",
      "201 à 1 000",
      "1 001 à 5 000",
      "Plus de 5 000"
     ],
     "el": "ensemble / indice",
     "us": "Tailles |K|, |G|, |E|, |R|, |L| : choisit l'échelle d'essai S1 à S6 de son type.",
     "fam": [
      "01",
      "03",
      "04",
      "05",
      "06"
     ]
    },
    {
     "n": "A4",
     "t": "De quel type est votre établissement ?",
     "type": "choix",
     "o": [
      [
       "Enseignement supérieur privé",
       "M1"
      ],
      [
       "Université ou supérieur public",
       "M2"
      ],
      [
       "Collège ou lycée",
       "M3"
      ],
      [
       "Formation professionnelle",
       "M4"
      ],
      [
       "Autre type d'établissement",
       "M5"
      ]
     ],
     "req": true,
     "el": "branchement",
     "us": "Dit dans quel module va une règle citée par un seul type.",
     "fam": [
      "01"
     ]
    }
   ]
  },
  {
   "id": "M1",
   "titre": "Enseignement supérieur privé",
   "apres": "B",
   "questions": [
    {
     "n": "M1.1",
     "t": "Comment un cours est-il décrit au moment de planifier ?",
     "type": "cases",
     "o": [
      "Nombre d'heures au total",
      "Nombre de séances par semaine",
      "Durée de chaque séance",
      "Date de début et date de fin",
      "Semaines précises"
     ],
     "autre": true,
     "req": true,
     "el": "structure temporelle",
     "us": "Volume V, nombre de séances par semaine f, dates I(c,g) du calendrier.",
     "fam": [
      "02",
      "04"
     ]
    },
    {
     "n": "M1.2",
     "t": "Quelle part des heures est assurée par des vacataires (intervenants extérieurs) ?",
     "type": "choix",
     "o": [
      "Moins de 10 %",
      "10 à 30 %",
      "31 à 60 %",
      "Plus de 60 %",
      "Je ne sais pas"
     ],
     "el": "paramètre",
     "us": "Part des enseignants ouverts seulement sur leurs créneaux déclarés (domaine S_l).",
     "fam": [
      "05"
     ]
    },
    {
     "n": "M1.3",
     "t": "Ces situations existent-elles chez vous ?",
     "type": "grille",
     "lignes": [
      "Un cours en amphi pour plusieurs groupes",
      "Un groupe coupé en deux pour les TD ou les TP",
      "Un cours commun à plusieurs filières",
      "Un groupe qui change de site dans la journée",
      "Des cours à distance",
      "Une salle ou un matériel partagé avec un autre établissement"
     ],
     "cols": [
      "Souvent",
      "Parfois",
      "Jamais"
     ],
     "el": "ensemble / indice",
     "us": "Hiérarchie des groupes et séances communes (feuilles G_l), trajets, salles partagées.",
     "fam": [
      "03",
      "06",
      "10",
      "12"
     ]
    },
    {
     "n": "M1.4",
     "t": "Vos étudiants en alternance sont présents selon quel rythme ?",
     "type": "choix",
     "o": [
      "Pas d'alternance",
      "Les mêmes jours chaque semaine",
      "Une semaine sur deux ou sur trois",
      "Par blocs de plusieurs semaines",
      "Le rythme change selon la filière"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Masques de semaines A(l) non continus.",
     "fam": [
      "02",
      "08"
     ]
    },
    {
     "n": "M1.5",
     "t": "Comment les examens sont-ils planifiés ?",
     "type": "choix",
     "o": [
      "Dans la même construction que les cours",
      "À part, sur une période réservée",
      "Au fil du semestre, à la place d'un cours",
      "Par quelqu'un d'autre"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Décide si les examens entrent dans L (écart F-8).",
     "fam": [
      "13"
     ]
    }
   ]
  },
  {
   "id": "M2",
   "titre": "Université ou supérieur public",
   "apres": "B",
   "questions": [
    {
     "n": "M2.1",
     "t": "Comment savez-vous quels étudiants suivent quel cours ?",
     "type": "choix",
     "o": [
      "Par groupe, fixé d'avance",
      "Par inscription de chaque étudiant",
      "Un mélange des deux"
     ],
     "autre": true,
     "req": true,
     "el": "ensemble / indice",
     "us": "Conflits par feuille ou par étudiant (écart F-5).",
     "fam": [
      "03"
     ]
    },
    {
     "n": "M2.2",
     "t": "Quand un étudiant a deux cours en même temps, que faites-vous ?",
     "type": "choix",
     "o": [
      "On déplace un cours",
      "On demande à l'étudiant de changer de choix",
      "On accepte le conflit s'il touche peu d'étudiants",
      "Cela n'arrive pas"
     ],
     "autre": true,
     "el": "contrainte souple + poids",
     "us": "Conflit individuel dur, ou souple avec un seuil.",
     "fam": [
      "03",
      "14"
     ]
    },
    {
     "n": "M2.3",
     "t": "Qui attribue les salles ?",
     "type": "choix",
     "o": [
      "Un service central",
      "Chaque département",
      "Les grandes salles au centre, les autres au département"
     ],
     "autre": true,
     "el": "processus / produit",
     "us": "Sous-ensembles R par département, ordre de résolution.",
     "fam": [
      "06",
      "12"
     ]
    },
    {
     "n": "M2.4",
     "t": "Quand les enseignants-chercheurs ont des jours sans cours, comment cela se règle-t-il ?",
     "type": "choix",
     "o": [
      "C'est une règle fixe",
      "On essaie",
      "Non",
      "Je ne sais pas"
     ],
     "el": "contrainte souple + poids",
     "us": "Jours sans cours par enseignant, dur ou souple.",
     "fam": [
      "05",
      "09"
     ]
    },
    {
     "n": "M2.5",
     "t": "Comment un cours est-il décrit au moment de planifier ?",
     "type": "cases",
     "o": [
      "Nombre d'heures au total",
      "Nombre de séances par semaine",
      "Date de début et date de fin",
      "Semaines précises"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Volume V et dates I(c,g).",
     "fam": [
      "02",
      "04"
     ]
    }
   ]
  },
  {
   "id": "M3",
   "titre": "Collège ou lycée",
   "apres": "B",
   "questions": [
    {
     "n": "M3.1",
     "t": "L'emploi du temps reste-t-il le même toute l'année ?",
     "type": "choix",
     "o": [
      "Oui, le même chaque semaine",
      "Une semaine sur deux est différente",
      "Il change à chaque trimestre ou semestre"
     ],
     "autre": true,
     "req": true,
     "el": "structure temporelle",
     "us": "Une semaine type, semaines A et B, ou périodes.",
     "fam": [
      "02"
     ]
    },
    {
     "n": "M3.2",
     "t": "Avez-vous des cours placés au même moment pour plusieurs classes (langues, options) ?",
     "type": "choix",
     "o": [
      "Oui, beaucoup",
      "Oui, quelques-uns",
      "Non"
     ],
     "el": "contrainte dure",
     "us": "Cours alignés (d_ensemble, EN_MEME_TEMPS).",
     "fam": [
      "03",
      "04"
     ]
    },
    {
     "n": "M3.3",
     "t": "Comment les élèves sont-ils répartis dans les langues et les options ?",
     "type": "choix",
     "o": [
      "Par classe entière",
      "Par groupes mélangeant plusieurs classes",
      "Les deux"
     ],
     "autre": true,
     "el": "ensemble / indice",
     "us": "Groupes transversaux, conflits par élève (F-5, F-6).",
     "fam": [
      "03"
     ]
    },
    {
     "n": "M3.4",
     "t": "Quelles règles tiennent compte du professeur principal ?",
     "type": "cases",
     "o": [
      "Il a plus d'heures avec sa classe",
      "Il a une heure de vie de classe",
      "Il voit sa classe en début ou en fin de semaine",
      "Aucune"
     ],
     "autre": true,
     "el": "contrainte souple + poids",
     "us": "Séance de vie de classe, préférences de placement.",
     "fam": [
      "05",
      "08"
     ]
    },
    {
     "n": "M3.5",
     "t": "Vos heures de demi-groupe doivent-elles être placées ensemble ?",
     "type": "choix",
     "o": [
      "Oui, les deux moitiés en même temps",
      "Oui, l'une après l'autre",
      "Non",
      "Pas de demi-groupe"
     ],
     "el": "contrainte dure",
     "us": "Relation entre séances jumelles (en même temps ou à la suite).",
     "fam": [
      "03",
      "04"
     ]
    }
   ]
  },
  {
   "id": "M4",
   "titre": "Formation professionnelle",
   "apres": "B",
   "questions": [
    {
     "n": "M4.1",
     "t": "Comment vos groupes entrent-ils en formation ?",
     "type": "choix",
     "o": [
      "Tous en même temps",
      "Plusieurs entrées dans l'année, à dates fixes",
      "Entrées à tout moment"
     ],
     "autre": true,
     "req": true,
     "el": "structure temporelle",
     "us": "Dates D_g, nombre de segments du calendrier.",
     "fam": [
      "02",
      "03"
     ]
    },
    {
     "n": "M4.2",
     "t": "Quelle est la durée habituelle d'une séance ?",
     "type": "choix",
     "o": [
      "1 à 2 heures",
      "Une demi-journée",
      "Une journée entière",
      "Plusieurs jours à la suite"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Durées d_l au-delà de deux créneaux (écart F-3).",
     "fam": [
      "04",
      "07"
     ]
    },
    {
     "n": "M4.3",
     "t": "Dans un atelier, qu'est-ce qui limite le nombre de personnes ?",
     "type": "choix",
     "o": [
      "Le nombre de postes ou de machines",
      "La surface ou la sécurité",
      "Le nombre de formateurs",
      "Rien de précis"
     ],
     "autre": true,
     "el": "contrainte dure",
     "us": "Plafond dur de capacité (hard_cap), ressource poste.",
     "fam": [
      "06",
      "10",
      "11"
     ]
    },
    {
     "n": "M4.4",
     "t": "Comment les périodes en entreprise sont-elles placées ?",
     "type": "choix",
     "o": [
      "Fixées avant l'emploi du temps",
      "Placées par l'emploi du temps",
      "Pas de période en entreprise"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Semaines indisponibles du groupe (données ou variables).",
     "fam": [
      "02",
      "08"
     ]
    },
    {
     "n": "M4.5",
     "t": "Qui choisit le formateur d'un module ?",
     "type": "choix",
     "o": [
      "Il est connu avant l'emploi du temps",
      "Plusieurs sont possibles, on choisit en planifiant",
      "Il est trouvé après"
     ],
     "autre": true,
     "el": "ensemble / indice",
     "us": "Choix de l'enseignant comme variable (écart F-2).",
     "fam": [
      "05"
     ]
    }
   ]
  },
  {
   "id": "M5",
   "titre": "Votre type d'établissement",
   "apres": "B",
   "questions": [
    {
     "n": "M5.1",
     "t": "Comment décririez-vous votre établissement en quelques mots ?",
     "type": "court",
     "el": "branchement",
     "us": "Rattache la réponse à un module existant ou en ouvre un.",
     "fam": [
      "01"
     ]
    },
    {
     "n": "M5.2",
     "t": "Parmi ces situations, lesquelles existent chez vous ?",
     "type": "cases",
     "o": [
      "Des groupes qui commencent à des dates différentes",
      "Des intervenants extérieurs",
      "Des ateliers ou laboratoires",
      "Un groupe coupé en deux",
      "Des cours communs à plusieurs groupes",
      "Des périodes en entreprise"
     ],
     "autre": true,
     "el": "ensemble / indice",
     "us": "Dit quels éléments du noyau servent à ce type.",
     "fam": [
      "03",
      "05",
      "06"
     ]
    }
   ]
  },
  {
   "id": "B",
   "titre": "Comment vous faites aujourd'hui",
   "questions": [
    {
     "n": "B1",
     "t": "À quelle fréquence construisez-vous un emploi du temps complet ?",
     "type": "choix",
     "o": [
      "Une fois par an",
      "Chaque semestre",
      "Chaque trimestre",
      "Chaque mois",
      "Chaque semaine"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Horizon W du calcul.",
     "fam": [
      "02",
      "15"
     ]
    },
    {
     "n": "B2",
     "t": "Combien de temps cela vous prend-il ?",
     "type": "grille",
     "lignes": [
      "Avant la rentrée, vous commencez",
      "Du début à la version finale",
      "En temps de travail cumulé",
      "Par mois, à gérer les changements"
     ],
     "cols": [
      "Moins de 2 jours",
      "3 à 5 jours",
      "1 à 2 semaines",
      "3 à 4 semaines",
      "1 à 2 mois",
      "Plus de 2 mois"
     ],
     "el": "processus / produit",
     "us": "Temps de planification par type ; objectif de temps du produit.",
     "fam": [
      "15",
      "16"
     ]
    },
    {
     "n": "B3",
     "t": "Combien… ?",
     "type": "grille",
     "lignes": [
      "… de personnes construisent l'emploi du temps",
      "… de versions avant la version finale",
      "… de changements par semaine en cours d'année"
     ],
     "cols": [
      "0 ou 1",
      "2 à 3",
      "4 à 6",
      "7 à 15",
      "16 et plus",
      "Je ne sais pas"
     ],
     "el": "processus / produit",
     "us": "Poids de la stabilité, nombre de réoptimisations.",
     "fam": [
      "15",
      "16"
     ]
    },
    {
     "n": "B4",
     "t": "Avec quoi construisez-vous l'emploi du temps ?",
     "type": "cases",
     "o": [
      "Papier ou tableau",
      "Excel ou tableur",
      "Un logiciel d'emploi du temps",
      "Un logiciel de gestion de l'école"
     ],
     "autre": true,
     "el": "processus / produit",
     "us": "Formats d'import ; comparaison avec les outils cités.",
     "fam": [
      "15"
     ]
    }
   ]
  },
  {
   "id": "C",
   "titre": "Vos horaires et votre calendrier",
   "questions": [
    {
     "n": "C1",
     "t": "Quand avez-vous cours ?",
     "type": "cases",
     "o": [
      "Du lundi au vendredi, en journée",
      "Le vendredi avec un horaire aménagé",
      "Le samedi matin",
      "Le samedi après-midi",
      "Le dimanche",
      "Le soir, après 18 h"
     ],
     "autre": true,
     "el": "ensemble / indice",
     "us": "Ensembles J et S, régimes de jour et du soir.",
     "fam": [
      "07"
     ]
    },
    {
     "n": "C2",
     "t": "Combien de temps durent vos séances ?",
     "type": "cases",
     "o": [
      "Moins d'une heure",
      "1 heure",
      "1 heure 30",
      "2 heures",
      "3 heures",
      "Une demi-journée ou plus"
     ],
     "autre": true,
     "req": true,
     "el": "structure temporelle",
     "us": "Durées d_l et pas de temps de la grille.",
     "fam": [
      "04",
      "07"
     ]
    },
    {
     "n": "C3",
     "t": "Vos horaires changent-ils dans ces cas ?",
     "type": "cases",
     "o": [
      "Selon le jour",
      "Selon le niveau ou la filière",
      "Pendant le Ramadan",
      "Pendant les examens",
      "Une semaine sur deux",
      "Ils ne changent pas"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Grilles S par régime et par période.",
     "fam": [
      "02",
      "07",
      "13"
     ]
    },
    {
     "n": "C4",
     "t": "Votre emploi du temps est-il… ?",
     "type": "choix",
     "o": [
      "La même semaine répétée",
      "Des dates précises, chaque semaine peut différer",
      "Un mélange des deux"
     ],
     "req": true,
     "el": "structure temporelle",
     "us": "Semaine type, masque de semaines, ou séances datées (modèles A, B, C du plan).",
     "fam": [
      "02"
     ]
    },
    {
     "n": "C5",
     "t": "Vos groupes commencent-ils les cours en même temps ?",
     "type": "choix",
     "o": [
      [
       "Oui, tous la même semaine",
       "D"
      ],
      [
       "Non, avec 1 ou 2 semaines d'écart",
       "C2"
      ],
      [
       "Non, avec 3 à 6 semaines d'écart",
       "C2"
      ],
      [
       "Non, avec plus de 6 semaines d'écart",
       "C2"
      ]
     ],
     "req": true,
     "el": "structure temporelle",
     "us": "Existence des dates D_g et nombre de segments.",
     "fam": [
      "02",
      "03"
     ]
    }
   ]
  },
  {
   "id": "C2",
   "titre": "Quand un groupe commence plus tard",
   "questions": [
    {
     "n": "C6",
     "t": "Si ce groupe partage un cours avec d'autres, que se passe-t-il ?",
     "type": "choix",
     "o": [
      "On attend qu'il arrive",
      "On commence sans lui, il rattrape",
      "On lui fait un cours à part",
      "Les cours ne sont jamais partagés dans ce cas"
     ],
     "autre": true,
     "el": "structure temporelle",
     "us": "Règle de la séance commune (union ou intersection des semaines, modèle § 5.2).",
     "fam": [
      "02",
      "03"
     ]
    }
   ]
  },
  {
   "id": "D",
   "titre": "Vos règles",
   "questions": [
    {
     "n": "D1",
     "t": "Personnes et groupes : pour chaque règle, dites si elle s'applique.",
     "type": "grille",
     "lignes": [
      "Respecter les vœux des enseignants",
      "Un maximum d'heures par jour pour un enseignant",
      "Un maximum d'heures par semaine pour un enseignant",
      "Peu de trous pour les enseignants",
      "Peu de trous pour les étudiants ou élèves",
      "Une pause pour déjeuner",
      "Le temps de trajet entre deux sites"
     ],
     "cols": [
      "On ne l'enfreint jamais",
      "On essaie",
      "Pas chez nous"
     ],
     "req": true,
     "el": "contrainte dure",
     "us": "Colonne 1 : dur (h10 à h12, plafond hebdomadaire) ; colonne 2 : souple (s04, s05), poids tiré de E1 ; colonne 3 : drapeau coupé.",
     "fam": [
      "05",
      "07",
      "09",
      "12",
      "14"
     ]
    },
    {
     "n": "D2",
     "t": "Salles et enchaînements : pour chaque règle, dites si elle s'applique.",
     "type": "grille",
     "lignes": [
      "Une salle du bon type (labo, informatique…)",
      "Les équipements demandés",
      "Assez de places pour le groupe",
      "La même salle pour deux cours qui se suivent",
      "Le cours magistral avant les TD et TP",
      "Pas deux fois la même matière dans la journée",
      "Pas trop d'heures de cours à la suite"
     ],
     "cols": [
      "On ne l'enfreint jamais",
      "On essaie",
      "Pas chez nous"
     ],
     "req": true,
     "el": "contrainte dure",
     "us": "h04 à h06 ; s02, s03, s09 ; d_plafond ; même lecture que D1.",
     "fam": [
      "04",
      "06",
      "08",
      "14"
     ]
    },
    {
     "n": "D3",
     "t": "Combien de places en trop acceptez-vous, au plus, pour un groupe dans une salle trop petite ?",
     "type": "choix",
     "o": [
      "Aucune",
      "1 ou 2",
      "3 à 5",
      "6 à 10",
      "Plus de 10",
      "On ne regarde pas"
     ],
     "req": true,
     "el": "paramètre",
     "us": "Marge p_r et sa médiane par type (modèle § 5.1).",
     "fam": [
      "06"
     ]
    },
    {
     "n": "D4",
     "t": "Qu'est-ce qui fixe une limite jamais dépassée dans une salle ?",
     "type": "cases",
     "o": [
      "La capacité de sécurité affichée",
      "Le nombre de sièges",
      "Le nombre de postes ou de machines",
      "Rien de précis"
     ],
     "autre": true,
     "el": "contrainte dure",
     "us": "Plafond dur hard_cap et sa source.",
     "fam": [
      "06",
      "10",
      "11"
     ]
    },
    {
     "n": "D5",
     "t": "Quand un changement survient en cours d'année, que voulez-vous garder en priorité ?",
     "type": "choix",
     "o": [
      "Le plus possible de l'emploi du temps existant",
      "Le meilleur emploi du temps, même s'il change beaucoup",
      "Cela dépend du nombre de personnes touchées"
     ],
     "autre": true,
     "el": "contrainte souple + poids",
     "us": "Coût de changement en réoptimisation (constat M4).",
     "fam": [
      "15",
      "16"
     ]
    }
   ]
  },
  {
   "id": "E",
   "titre": "Ce qui compte le plus pour vous",
   "questions": [
    {
     "n": "E1",
     "t": "Classez les cinq critères les plus importants (1 = le plus important, un seul critère par rang).",
     "type": "rangs",
     "lignes": [
      "Peu de trous pour les étudiants",
      "Peu de trous pour les enseignants",
      "Les vœux des enseignants",
      "Une salle bien adaptée",
      "Une semaine équilibrée",
      "Peu de changements d'une semaine à l'autre",
      "Le coût (heures, salles, déplacements)"
     ],
     "cols": [
      "1",
      "2",
      "3",
      "4",
      "5"
     ],
     "el": "objectif",
     "us": "Poids w_k : rang moyen converti en poids (plan d'exploitation).",
     "fam": [
      "14",
      "17"
     ]
    },
    {
     "n": "E2",
     "t": "Quand il faut choisir, que gardez-vous ?",
     "type": "grille",
     "lignes": [
      "Le vœu d'un enseignant (gauche) ou une journée sans trou pour les étudiants (droite)",
      "La salle idéale (gauche) ou le bon créneau (droite)",
      "La bonne heure pour un groupe (gauche) ou l'heure stable toute l'année (droite)",
      "Un cours le soir (gauche) ou un cours reporté (droite)",
      "Deux matières le même jour (gauche) ou un trou dans la journée (droite)"
     ],
     "cols": [
      "À gauche",
      "À droite",
      "Cela dépend"
     ],
     "el": "contrainte souple + poids",
     "us": "Rapports entre deux poids, contrôle de cohérence de E1.",
     "fam": [
      "14"
     ]
    },
    {
     "n": "E3",
     "t": "Qu'est-ce qui fait qu'un emploi du temps est mauvais, à vos yeux ?",
     "type": "long",
     "el": "contrainte souple + poids",
     "us": "Découvre les critères absents des listes.",
     "fam": [
      "09",
      "14"
     ]
    }
   ]
  },
  {
   "id": "F",
   "titre": "Vos difficultés et vos attentes",
   "questions": [
    {
     "n": "F1",
     "t": "Quelles sont vos principales difficultés (trois au plus) ?",
     "type": "cases",
     "max": 3,
     "o": [
      "Les disponibilités arrivent trop tard",
      "Les effectifs sont inconnus ou changent",
      "Pas assez de salles adaptées",
      "Trop de règles qui se contredisent",
      "Les changements de dernière minute",
      "Les validations prennent du temps",
      "Les données sont dispersées"
     ],
     "autre": true,
     "el": "processus / produit",
     "us": "Causes de retard, ordre des fonctions du produit.",
     "fam": [
      "15",
      "16"
     ]
    },
    {
     "n": "F2",
     "t": "Qu'est-ce qui vous manque le plus ?",
     "type": "choix",
     "o": [
      "Des salles",
      "Des enseignants disponibles",
      "Des équipements",
      "Des créneaux dans la semaine",
      "Rien de tout cela"
     ],
     "autre": true,
     "el": "paramètre",
     "us": "Ressource tendue (rho_rooms, rho_teachers, rho_groups) des instances d'essai.",
     "fam": [
      "06",
      "10"
     ]
    },
    {
     "n": "F3",
     "t": "Que devrait faire un outil (quatre choix au plus) ?",
     "type": "cases",
     "max": 4,
     "o": [
      "Proposer un emploi du temps complet",
      "Recalculer après une absence",
      "Dire pourquoi c'est impossible",
      "Essayer « et si… »",
      "Proposer des moyens (salle, enseignant)",
      "Publier aux étudiants et aux enseignants",
      "Exporter vers Excel ou PDF"
     ],
     "autre": true,
     "el": "processus / produit",
     "us": "Feuille de route ; explication de l'infaisable ; simulation.",
     "fam": [
      "15",
      "16",
      "18"
     ]
    },
    {
     "n": "F4",
     "t": "Combien de temps accepteriez-vous d'attendre un emploi du temps complet ?",
     "type": "choix",
     "o": [
      "Moins d'une minute",
      "1 à 5 minutes",
      "6 à 30 minutes",
      "Une heure",
      "Une nuit"
     ],
     "el": "paramètre",
     "us": "Temps cibles du protocole, critère d'arrêt.",
     "fam": [
      "15"
     ]
    }
   ]
  },
  {
   "id": "G",
   "titre": "Pour finir",
   "questions": [
    {
     "n": "G1",
     "t": "Y a-t-il une règle importante que nous n'avons pas demandée ?",
     "type": "long",
     "el": "contrainte dure",
     "us": "Découvre les règles absentes du catalogue.",
     "fam": [
      "11",
      "14"
     ]
    },
    {
     "n": "G2",
     "t": "Accepteriez-vous… ?",
     "type": "cases",
     "o": [
      "Un entretien de 30 minutes",
      "De partager un emploi du temps sans nom",
      "De recevoir la synthèse des réponses"
     ],
     "el": "processus / produit",
     "us": "Volontaires du guide d'entretien ; instances anonymes.",
     "fam": []
    },
    {
     "n": "G3",
     "t": "Si oui, à quelle adresse e-mail vous écrire ?",
     "type": "email",
     "el": "processus / produit",
     "us": "Contact seulement ; séparé des réponses avant l'analyse.",
     "fam": []
    }
   ]
  }
 ]
};

const INTRODUCTION = [
  "Nous cherchons à comprendre comment les établissements construisent leurs emplois du temps, pour concevoir un outil qui respecte leurs vraies règles.",
  "Durée : 12 à 15 minutes. Répondre est facultatif, et vous pouvez vous arrêter à tout moment. Des ordres de grandeur suffisent.",
  "Aucun nom n'est demandé : ni le vôtre, ni celui de votre établissement, ni celui d'un enseignant ou d'un étudiant. Merci de n'en écrire aucun.",
  "Vos réponses servent à cette étude seulement et sont conservées 12 mois au plus. [FORMULATION À VALIDER] Conformément à la loi marocaine 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, si vous laissez une adresse e-mail, vous pouvez demander à la consulter, la corriger ou la supprimer, et vous opposer à son usage, en écrivant au contact ci-dessous.",
].join("\n\n");

function creerFormulaire() {
  if (!CONTACT) throw new Error("Écrire d'abord l'adresse de contact dans CONTACT.");
  const f = FormApp.create(DONNEES.titre, false); // non publié
  f.setDescription(INTRODUCTION + "\n\nContact : " + CONTACT + "\nPour partager un document (emploi du temps sans nom), écrivez à cette adresse.");
  f.setProgressBar(true);
  f.setCollectEmail(false);
  f.setAllowResponseEdits(true);
  f.setConfirmationMessage("Merci pour votre temps. Si vous l'avez demandé, vous recevrez la synthèse des réponses.");

  // 1. Pages et questions, dans l'ordre. Les sauts viennent après : une page doit exister pour être visée.
  const pages = {}, aRelier = [];
  DONNEES.sections.forEach(function (s, i) {
    if (i > 0) pages[s.id] = f.addPageBreakItem().setTitle(s.titre);
    s.questions.forEach(function (q) { ajouter(f, q, aRelier); });
  });
  // 2. Choix qui envoient à une section
  aRelier.forEach(function (x) {
    x.item.setChoices(x.q.o.map(function (o) {
      return o[1] === "FIN" ? x.item.createChoice(o[0], FormApp.PageNavigationType.SUBMIT) : x.item.createChoice(o[0], pages[o[1]]);
    }));
  });
  // 3. Après un module, aller au tronc commun : setGoToPage d'une page règle la suite de la page qui la PRÉCÈDE.
  DONNEES.sections.forEach(function (s, i) {
    const suivante = DONNEES.sections[i + 1];
    if (s.apres && suivante && suivante.id !== s.apres) pages[suivante.id].setGoToPage(pages[s.apres]);
  });
  Logger.log("Modifier : " + f.getEditUrl());
  Logger.log("Répondre (après publication) : " + f.getPublishedUrl());
}

function ajouter(f, q, aRelier) {
  let item;
  const saute = (q.o || []).some(function (o) { return typeof o !== "string"; });
  if (q.type === "choix") {
    item = f.addMultipleChoiceItem();
    if (saute) aRelier.push({ item: item, q: q });
    else item.setChoiceValues(q.o).showOtherOption(q.autre === true);
  } else if (q.type === "cases") {
    item = f.addCheckboxItem();
    item.setChoiceValues(q.o).showOtherOption(q.autre === true);
    if (q.max) item.setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(q.max).setHelpText(q.max + " choix au plus").build());
  } else if (q.type === "grille" || q.type === "rangs") {
    item = f.addGridItem().setRows(q.lignes).setColumns(q.cols);
    if (q.type === "rangs") item.setValidation(FormApp.createGridValidation().setHelpText("Un seul critère par rang").requireLimitOneResponsePerColumn().build());
  } else if (q.type === "long") {
    item = f.addParagraphTextItem().setHelpText("Facultatif. N'écrivez aucun nom.");
  } else if (q.type === "email") {
    item = f.addTextItem().setHelpText("Facultatif. Cette adresse est séparée de vos réponses avant l'analyse.");
    item.setValidation(FormApp.createTextValidation().setHelpText("Une adresse e-mail valide").requireTextIsEmail().build());
  } else {
    item = f.addTextItem().setHelpText("Sans nom d'établissement.");
  }
  item.setTitle(q.t).setRequired(q.req === true);
}
