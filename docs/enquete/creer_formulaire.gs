/**
 * Crée le questionnaire dans Google Forms. Produit par docs/enquete/generer.py : ne pas modifier à la main.
 *
 * Mode d'emploi, en cinq étapes :
 * 1. Avec le compte Google qui recevra les réponses, ouvrir https://script.google.com puis « Nouveau projet ».
 * 2. Effacer le contenu, coller tout ce fichier, puis écrire votre adresse (CONTACT) et votre nom (RESPONSABLE) entre les guillemets.
 *    Ils ne vont jamais dans le dépôt, qui est public.
 * 3. Choisir la fonction « creerFormulaire », cliquer « Exécuter », puis accorder l'autorisation demandée (Forms, pour votre compte).
 * 4. Ouvrir « Journal d'exécution » : le lien de modification s'y trouve. Le formulaire est NON PUBLIÉ : relire chaque section et tester les deux parcours (groupes décalés ou non).
 * 5. Faire le test pilote (QUESTIONNAIRE.md, § 8), corriger, puis cliquer « Publier » dans Forms et copier le lien de réponse.
 *
 * Méthodes de FormApp vérifiées dans https://developers.google.com/apps-script/reference/forms (3 déc. 2026).
 */
const CONTACT = "";      // exemple : "nom@exemple.org"
const RESPONSABLE = "";  // votre nom : la loi demande de dire qui mène l'enquête
const FORMULAIRE = "";   // seulement pour corrigerFormulaire() : lien de MODIFICATION du formulaire déjà créé

const DONNEES = {
 "titre": "Comment votre établissement construit-il ses emplois du temps ? (supérieur privé)",
 "sections": [
  {
   "id": "INTRO",
   "titre": "Avant de commencer",
   "questions": [
    {
     "n": "I1",
     "t": "J'ai lu ce qui précède et j'accepte que mes réponses soient utilisées pour cette étude.",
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
      "Je construis l'emploi du temps",
      "Je le coordonne ou le valide (direction des études, responsable de filière)",
      "Je saisis ou je corrige (scolarité)",
      "J'enseigne"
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
      "Campus ou sites",
      "Étudiants",
      "Enseignants permanents et vacataires",
      "Salles",
      "Groupes (promotions, TD, TP)",
      "Modules par semestre"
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
     "t": "De quel type est votre établissement supérieur privé ?",
     "type": "choix",
     "o": [
      "École de commerce ou de gestion",
      "École d'ingénieurs",
      "Université privée",
      "Institut ou école spécialisée (santé, art, informatique…)",
      "BTS, licence professionnelle ou équivalent",
      "Plusieurs de ces types"
     ],
     "autre": true,
     "req": true,
     "el": "branchement",
     "us": "Dit dans quel module va une règle citée par un seul type d'école.",
     "fam": [
      "01"
     ]
    }
   ]
  },
  {
   "id": "P",
   "titre": "Vos cours, vos groupes, vos intervenants",
   "questions": [
    {
     "n": "P1",
     "t": "Comment un module est-il décrit au moment de planifier ?",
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
     "n": "P2",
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
     "n": "P3",
     "t": "Quand les vacataires donnent-ils leurs disponibilités ?",
     "type": "choix",
     "o": [
      "Une fois avant le semestre",
      "Chaque mois",
      "Chaque semaine",
      "Au fur et à mesure",
      "Nous n'avons pas de vacataires"
     ],
     "autre": true,
     "el": "processus / produit",
     "us": "Fréquence de recalcul, stabilité à prévoir.",
     "fam": [
      "05",
      "16"
     ]
    },
    {
     "n": "P4",
     "t": "Ces situations existent-elles chez vous ?",
     "type": "grille",
     "lignes": [
      "Un CM pour plusieurs groupes ou filières",
      "Un groupe coupé en deux pour les TD ou les TP",
      "Des étudiants qui choisissent leurs options",
      "Un groupe qui change de campus dans la journée",
      "Des cours à distance",
      "Des cours du soir ou du week-end",
      "Des examens placés en même temps que les cours",
      "Une salle ou un matériel partagé avec un autre établissement"
     ],
     "cols": [
      "Souvent",
      "Parfois",
      "Jamais"
     ],
     "el": "ensemble / indice",
     "us": "Hiérarchie des groupes et séances communes, options (conflits par étudiant, F-5), trajets, régimes, examens (F-8).",
     "fam": [
      "03",
      "06",
      "07",
      "10",
      "12",
      "13"
     ]
    },
    {
     "n": "P5",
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
      "Avant le début du semestre, vous commencez",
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
     "t": "Quand vos étudiants ont-ils cours ?",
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
      "1 heure",
      "1 heure 30",
      "2 heures",
      "3 heures",
      "Une demi-journée",
      "Une journée"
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
      "Selon la filière ou l'année d'études",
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
     "t": "Vos groupes et promotions commencent-ils les cours en même temps ?",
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
   "titre": "Quand un groupe commence plus tard (rentrée décalée)",
   "questions": [
    {
     "n": "C6",
     "t": "Si ce groupe partage un CM ou un module avec d'autres, que se passe-t-il ?",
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
      "Respecter les vœux des enseignants permanents",
      "Respecter les disponibilités des vacataires",
      "Un maximum d'heures par jour pour un enseignant",
      "Un maximum d'heures par semaine pour un enseignant",
      "Peu de trous pour les enseignants",
      "Peu de trous pour les étudiants",
      "Une pause pour déjeuner",
      "Le temps de trajet entre deux campus"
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
      "Une salle du bon type (amphi, informatique, labo…)",
      "Les équipements demandés",
      "Assez de places pour le groupe",
      "La même salle pour deux cours qui se suivent",
      "Le CM avant les TD et les TP",
      "Pas deux séances du même module dans la journée",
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
      "Les vœux et disponibilités des enseignants",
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
      "La disponibilité d'un vacataire (gauche) ou le meilleur créneau du groupe (droite)",
      "La salle idéale (gauche) ou le bon créneau (droite)",
      "Un cours le soir ou le samedi (gauche) ou un cours reporté (droite)",
      "Deux séances du même module le même jour (gauche) ou un trou dans la journée (droite)"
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
      "Les disponibilités des vacataires arrivent trop tard",
      "Les effectifs et les inscriptions changent après la rentrée",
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
     "t": "Accepteriez-vous… ? (Si oui, écrivez-nous à l'adresse de contact : elle n'est pas demandée ici.)",
     "type": "cases",
     "o": [
      "Un entretien de 30 minutes",
      "De partager un emploi du temps sans nom",
      "De recevoir la synthèse des réponses"
     ],
     "el": "processus / produit",
     "us": "Volontaires du guide d'entretien ; instances anonymes.",
     "fam": []
    }
   ]
  }
 ]
};

function introduction() {
  if (!CONTACT || !RESPONSABLE) throw new Error("Écrire d'abord CONTACT et RESPONSABLE, en haut du script.");
  return [
    "Ce questionnaire est mené par " + RESPONSABLE + ", porteur du projet Planner, pour comprendre comment les établissements supérieurs privés construisent leurs emplois du temps. Durée : 12 à 15 minutes ; des ordres de grandeur suffisent.",
    "Répondre est facultatif : vous pouvez vous arrêter à tout moment, sans conséquence. Seules quelques questions sont obligatoires pour que la réponse soit utilisable.",
    "Aucun nom n'est demandé. N'en écrivez aucun : ni le vôtre, ni celui de votre établissement, ni celui d'un enseignant ou d'un étudiant. Les réponses ne sont lues que par l'équipe du projet, servent à cette étude seulement, et sont effacées après 12 mois ; seuls des totaux sont gardés et publiés.",
    "Les réponses sont enregistrées dans un compte Google, hors du Maroc. Conformément à la loi 09-08, si vous nous écrivez, vous pouvez consulter, corriger ou faire supprimer ce qui vous concerne, ou vous y opposer, à l'adresse : " + CONTACT + ".",
    "Pour un entretien, recevoir la synthèse ou partager un emploi du temps sans nom, écrivez à cette adresse. Votre message est effacé 30 jours après.",
  ].join("\n\n");
}

function creerFormulaire() {
  const texte = introduction();
  const f = FormApp.create(DONNEES.titre, false); // non publié
  f.setDescription(texte);
  f.setProgressBar(true);
  f.setCollectEmail(false);
  f.setAllowResponseEdits(true);
  f.setConfirmationMessage("Merci pour votre temps. Pour un entretien ou la synthèse des réponses, écrivez à " + CONTACT + ".");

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
  } else {
    item = f.addTextItem().setHelpText("Sans nom d'établissement.");
  }
  item.setTitle(q.t).setRequired(q.req === true);
}

/**
 * Corrige un formulaire DÉJÀ créé (lien de modification dans FORMULAIRE) : introduction, message final, libellés, question e-mail.
 * Aucune réponse n'est effacée : si des réponses existent déjà, la question e-mail n'est pas supprimée mais rendue muette, et le journal le dit.
 */
function corrigerFormulaire() {
  const texte = introduction();
  const f = FormApp.openByUrl(FORMULAIRE);
  f.setDescription(texte);
  f.setConfirmationMessage("Merci pour votre temps. Pour un entretien ou la synthèse des réponses, écrivez à " + CONTACT + ".");
  f.setCollectEmail(false);
  const nombre = f.getResponses().length;
  const libelles = {};
  DONNEES.sections.forEach(function (s) { s.questions.forEach(function (q) { libelles[q.n] = q.t; }); });
  f.getItems().forEach(function (item) {
    const titre = item.getTitle();
    if (titre.indexOf("Acceptez-vous que vos réponses") === 0) item.setTitle(libelles.I1);
    if (titre.indexOf("Accepteriez-vous…") === 0) item.setTitle(libelles.G2);
    if (titre.indexOf("Si oui, à quelle adresse e-mail") === 0) {
      if (nombre === 0) f.deleteItem(item);
      else item.setTitle("Merci de ne rien écrire ici (question retirée)").setHelpText("Écrivez plutôt à l'adresse de contact.");
    }
  });
  Logger.log("Corrigé. Réponses déjà reçues : " + nombre + (nombre ? " ; la question e-mail est muette, effacez vous-même les adresses déjà données." : " ; la question e-mail est supprimée."));
}
