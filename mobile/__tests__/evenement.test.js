// Rôle : lecture de la description d'un événement (lieu, programme, inscription, date limite) et lien depuis « À venir ».
import { estInvitation, etatInscription, lienSur, lireDescription } from '../src/evenement/lire';
import { elementsAVenir, evenementsDeLEtudiant } from '../src/accueil/aVenir';

test("« À venir » ne montre pas la journée d'une autre classe", () => {
  const tous = [
    { id_evenement: 17, titre: 'Forum', portee: 'groupe', description: 'Lieu : campus' },
    { id_evenement: 30, titre: 'Journée d’une autre classe', portee: 'groupe' },
    { id_evenement: 4, titre: 'Nouvel An', portee: 'etablissement' },
  ];
  expect(evenementsDeLEtudiant(tous, [{ id: 17, titre: 'Forum' }]).map((e) => e.id_evenement)).toEqual([17, 4]);
  // Tout l'établissement reste visible, même sans groupe (le serveur ne rend alors aucun événement)
  expect(evenementsDeLEtudiant(tous, []).map((e) => e.id_evenement)).toEqual([4]);
  // Une lecture en échec : rien n'est remplacé
  expect(evenementsDeLEtudiant(tous, null)).toBeNull();
  expect(evenementsDeLEtudiant(null, [])).toBeNull();
});

const DESCRIPTION = [
  'Rencontre autour des nouveaux outils.',
  'Lieu : campus Nord, rez-de-chaussée',
  'Programme :',
  '- Ateliers participatifs',
  '• Retours d’expérience',
  'Inscription : https://formulaire.exemple.org/inscription',
  'Date limite : 2026-12-01 17:00',
].join('\n');

test('la description donne le texte, le lieu, le programme, le lien et la date limite', () => {
  expect(lireDescription(DESCRIPTION)).toEqual({
    texte: ['Rencontre autour des nouveaux outils.'],
    lieu: 'campus Nord, rez-de-chaussée',
    programme: ['Ateliers participatifs', 'Retours d’expérience'],
    lien: 'https://formulaire.exemple.org/inscription',
    dateLimite: { date: '2026-12-01', heure: '17:00' },
  });
});

test('une description vide ou absente ne casse rien', () => {
  expect(lireDescription(null)).toEqual({ texte: [], lieu: null, programme: [], lien: null, dateLimite: null });
});

test('un tiret hors du programme reste du texte', () => {
  expect(lireDescription('- une remarque').texte).toEqual(['- une remarque']);
});

test('seul un lien https est gardé', () => {
  expect(lienSur('javascript:alert(1)')).toBeNull();
  expect(lienSur('http://exemple.org/x')).toBeNull();
  expect(lienSur('https://exemple.org/x')).toBe('https://exemple.org/x');
  expect(lireDescription('Inscription : javascript:alert(1)').lien).toBeNull();
});

test("l'inscription est ouverte jusqu'à la date limite, close après", () => {
  const lu = lireDescription(DESCRIPTION);
  expect(etatInscription(lu, new Date(2026, 11, 1, 16, 59))).toBe('ouverte');
  expect(etatInscription(lu, new Date(2026, 11, 1, 17, 1))).toBe('close');
  expect(etatInscription({ lien: null, dateLimite: null })).toBeNull();
  // Sans heure, la limite court jusqu'au soir
  expect(etatInscription({ lien: null, dateLimite: { date: '2026-12-01', heure: null } }, new Date(2026, 11, 1, 22, 0))).toBe('ouverte');
});

test("une invitation n'est pas un jour sans cours", () => {
  expect(estInvitation({ type_evenement: 'autre', description: 'Forum' })).toBe(true);
  expect(estInvitation({ type_evenement: 'autre', bloque_affectations: false })).toBe(true);
  expect(estInvitation({ type_evenement: 'autre', bloque_affectations: true, description: null })).toBe(false);
  expect(estInvitation({ type_evenement: 'ferie', description: 'Noël' })).toBe(false);
});

test("« À venir » garde l'identifiant de l'événement pour ouvrir son écran", () => {
  const [ligne] = elementsAVenir({
    evenements: [{ id_evenement: 17, titre: 'Forum', type_evenement: 'autre', date_debut: '2026-12-18', date_fin: '2026-12-18', heure_debut: '09:00:00', description: 'Lieu : campus' }],
    maintenant: new Date(2026, 11, 9, 8, 0),
  });
  expect(ligne).toMatchObject({ idEvenement: 17, type: 'evenement', titre: 'Forum', date: '2026-12-18', heure: '09:00' });
});
