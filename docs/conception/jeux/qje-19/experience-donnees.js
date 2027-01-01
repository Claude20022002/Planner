// Rôle : contenu fictif des maquettes de l'expérience des quiz (QJE-19) : question, réponses, noms, icônes et QR.
// Icônes : Lucide, licence ISC (shared/icones/LICENSE-lucide). Le QR mène à planner.example, une adresse réservée aux exemples.
/* exported ICONES, QR, QUIZ, ACTIVITES */
const ICONES = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  croix: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  unique: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="12" r="10"/>',
  multiple: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m16 9-5.5 5.5L8 12"/>',
  vraiFaux: '<circle cx="9" cy="12" r="3"/><rect width="20" height="14" x="2" y="5" rx="7"/>',
  courte: '<path d="M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6"/><path d="M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7"/><path d="M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1"/><path d="M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1"/><path d="M9 6v12"/>',
  nombre: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  ordre: '<path d="M11 5h10"/><path d="M11 12h10"/><path d="M11 19h10"/><path d="M4 4h1v5"/><path d="M4 9h2"/><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"/>',
  association: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  trous: '<path d="M16 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3"/><path d="M8 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  redigee: '<path d="M21 5H3"/><path d="M15 12H3"/><path d="M17 19H3"/>',
  sondage: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16h8"/><path d="M7 11h12"/><path d="M7 6h3"/>',
  nuage: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"/>',
  echelle: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  ouverte: '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>',
  plein: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
};

const QR = { cote: 29, trace: 'M0 0h7v1h-7zM8 0h2v1h-2zM12 0h2v1h-2zM18 0h3v1h-3zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM10 1h5v1h-5zM16 1h3v1h-3zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM13 2h1v1h-1zM15 2h2v1h-2zM18 2h3v1h-3zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h4v1h-4zM13 3h1v1h-1zM15 3h1v1h-1zM17 3h3v1h-3zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h2v1h-2zM14 4h2v1h-2zM19 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM11 5h1v1h-1zM13 5h1v1h-1zM15 5h1v1h-1zM17 5h3v1h-3zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h1v1h-1zM13 7h1v1h-1zM15 7h4v1h-4zM20 7h1v1h-1zM0 8h1v1h-1zM2 8h2v1h-2zM5 8h3v1h-3zM10 8h6v1h-6zM17 8h4v1h-4zM22 8h1v1h-1zM25 8h1v1h-1zM27 8h2v1h-2zM0 9h1v1h-1zM2 9h2v1h-2zM5 9h1v1h-1zM10 9h3v1h-3zM14 9h1v1h-1zM19 9h6v1h-6zM28 9h1v1h-1zM2 10h1v1h-1zM5 10h4v1h-4zM10 10h2v1h-2zM14 10h1v1h-1zM17 10h1v1h-1zM21 10h4v1h-4zM26 10h2v1h-2zM7 11h3v1h-3zM12 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM18 11h3v1h-3zM23 11h2v1h-2zM28 11h1v1h-1zM2 12h2v1h-2zM6 12h1v1h-1zM8 12h1v1h-1zM11 12h2v1h-2zM15 12h1v1h-1zM17 12h1v1h-1zM19 12h1v1h-1zM25 12h2v1h-2zM0 13h5v1h-5zM8 13h2v1h-2zM11 13h1v1h-1zM15 13h1v1h-1zM17 13h3v1h-3zM22 13h1v1h-1zM26 13h3v1h-3zM2 14h6v1h-6zM9 14h2v1h-2zM13 14h1v1h-1zM18 14h6v1h-6zM26 14h3v1h-3zM0 15h2v1h-2zM4 15h2v1h-2zM8 15h1v1h-1zM10 15h3v1h-3zM15 15h2v1h-2zM24 15h1v1h-1zM27 15h1v1h-1zM1 16h3v1h-3zM6 16h3v1h-3zM10 16h2v1h-2zM14 16h1v1h-1zM18 16h1v1h-1zM20 16h2v1h-2zM23 16h3v1h-3zM27 16h1v1h-1zM1 17h5v1h-5zM7 17h1v1h-1zM9 17h1v1h-1zM11 17h1v1h-1zM15 17h1v1h-1zM17 17h1v1h-1zM20 17h2v1h-2zM23 17h1v1h-1zM25 17h3v1h-3zM0 18h1v1h-1zM2 18h1v1h-1zM5 18h3v1h-3zM9 18h2v1h-2zM12 18h4v1h-4zM18 18h1v1h-1zM21 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM3 19h3v1h-3zM7 19h1v1h-1zM9 19h2v1h-2zM12 19h3v1h-3zM16 19h3v1h-3zM20 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM26 19h1v1h-1zM1 20h1v1h-1zM3 20h1v1h-1zM5 20h2v1h-2zM9 20h1v1h-1zM13 20h2v1h-2zM16 20h3v1h-3zM20 20h7v1h-7zM8 21h1v1h-1zM10 21h1v1h-1zM12 21h1v1h-1zM16 21h2v1h-2zM19 21h2v1h-2zM24 21h5v1h-5zM0 22h7v1h-7zM8 22h1v1h-1zM11 22h2v1h-2zM14 22h1v1h-1zM16 22h1v1h-1zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM11 23h5v1h-5zM20 23h1v1h-1zM24 23h2v1h-2zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM17 24h2v1h-2zM20 24h5v1h-5zM26 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM10 25h2v1h-2zM15 25h2v1h-2zM19 25h2v1h-2zM23 25h3v1h-3zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM14 26h1v1h-1zM17 26h2v1h-2zM23 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM12 27h1v1h-1zM20 27h1v1h-1zM22 27h1v1h-1zM24 27h2v1h-2zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM11 28h1v1h-1zM13 28h2v1h-2zM18 28h3v1h-3zM22 28h2v1h-2zM25 28h1v1h-1zM27 28h1v1h-1z' };

const QUIZ = {
  titre: 'Gestion des stocks',
  code: 'K7M2QP',
  adresse: 'planner.example/quiz',
  joueurs: 32,
  total: 8,
  numero: 3,
  duree: 20,
  enonce: 'Quel stock protège d’un retard de livraison ?',
  choix: [
    { texte: 'Le stock en transit', nombre: 4 },
    { texte: 'Le stock de sécurité', nombre: 17, bon: true },
    { texte: 'Le stock dormant', nombre: 2 },
    { texte: 'Le stock moyen', nombre: 7 },
  ],
  pourquoi: 'Il couvre la demande pendant que la livraison attendue n’est pas encore arrivée.',
  // Sondage : le choix de chaque réponse, dans l'ordre d'arrivée
  sondage: {
    enonce: 'Quel sujet revoir avant l’examen ?',
    choix: ['Le stock de sécurité', 'Le point de commande', 'La méthode ABC', 'Le coût de stockage'],
    votes: [1, 0, 1, 2, 1, 3, 1, 0, 1, 2, 1, 0, 2, 1, 0, 1, 1, 3, 2, 0, 1, 0, 1, 2, 1, 0, 3, 1, 0, 2],
  },
  arrivees: ['Lina', 'Yanis', 'Sara', 'Omar', 'Inès', 'Hugo', 'Maya', 'Adam', 'Nour', 'Léo', 'Salma', 'Idris', 'Zoé', 'Karim', 'Aya', 'Théo', 'Rim', 'Paul', 'Dina', 'Malik', 'Ève', 'Samy', 'Lou', 'Anas'],
  classement: [
    ['Sara B.', 2710], ['Omar T.', 2655], ['Lina K.', 2540], ['Hugo M.', 2310], ['Nour A.', 2295],
    ['Idris F.', 2120], ['Maya S.', 1980], ['Adam R.', 1875], ['Zoé P.', 1830], ['Yanis D.', 1790],
  ],
  equipes: [['TP 2', 1840], ['TP 1', 1715], ['TP 3', 1580]],
  nuage: [['disponible', 9], ['fiable', 6], ['rentable', 5], ['juste', 4], ['visible', 3], ['sûr', 2], ['rapide', 2], ['propre', 1]],
  association: [
    ['Stock de sécurité', 'C', 'Couvre un retard', 24], ['Stock dormant', 'A', 'Ne sort plus', 27],
    ['Stock en transit', 'D', 'Est sur la route', 21], ['Stock moyen', 'B', 'Sert à calculer le coût', 12],
  ],
};

/** Activités faites ou au plan des lots 1b et 2 de QJE-19 : groupe, puis [icône, nom, phrase]. */
const ACTIVITES = [
  ['Vérifier', 'Une bonne réponse, des points.', [
    ['unique', 'Choix unique', 'Une seule bonne réponse.'], ['multiple', 'Choix multiple', 'Plusieurs bonnes réponses.'],
    ['vraiFaux', 'Vrai ou faux', 'Une affirmation à juger.'], ['courte', 'Réponse courte', 'Un mot ou une expression à écrire.'],
    ['nombre', 'Nombre', 'Une valeur, avec une unité et une marge.'], ['ordre', 'Remise en ordre', 'Des étapes ou des dates à ranger.'],
    ['association', 'Association', 'Des éléments à relier deux par deux.'], ['trous', 'Texte à trous', 'Des mots à retrouver dans un texte.'],
    ['image', 'Zone sur une image', 'Un endroit à toucher.'], ['redigee', 'Réponse rédigée', 'À faire seul, pas en direct.'],
  ]],
  ['Demander un avis', 'Sans nom, sans points.', [
    ['sondage', 'Sondage', 'Des choix, sans bonne réponse.'], ['nuage', 'Nuage de mots', 'Un à trois mots par étudiant.'],
    ['echelle', 'Échelle', 'Une note de 1 à 5.'], ['ouverte', 'Question ouverte', 'Une phrase ou deux.'],
  ]],
];
