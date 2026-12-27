// Rôle : lectures de « Mes cours et supports » (conception, § 4 et § 6.1) : copie hors ligne, classes réunies, sondages hors copie, Bibliothèque cachée tant que Q14 n'est pas faite.
const mockMemoire = new Map();
// Les devoirs ont leurs propres tests : ici l'interrupteur reste éteint, même quand l'application l'allume
jest.mock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: false }));
jest.mock('../src/cache', () => ({
  lireCache: jest.fn(async (cle) => mockMemoire.get(cle) ?? null),
  ecrireCache: jest.fn(async (cle, donnees, le = new Date()) => mockMemoire.set(cle, { donnees, le: le.toISOString() })),
}));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  }
  return { ErreurApi };
});
jest.mock('../src/api/donnees', () => ({
  chargerMesCours: jest.fn(),
  chargerEspaceCours: jest.fn(),
  chargerSondages: jest.fn(),
  chargerDocumentsCours: jest.fn(),
  chargerSeances: jest.fn(async () => ({ seances: [] })),
}));
jest.mock('../src/api/ficheCours', () => ({
  chargerEnseignantsCours: jest.fn(async () => [{ id_user: 8, prenom: 'Ada', nom: 'Martin' }]),
  chargerAnnoncesCours: jest.fn(async () => ({ annonces: [{ id: 9, titre: 'Salle changée', date: '2026-12-08T09:00:00Z' }] })),
}));

jest.mock('../src/projets/api', () => ({ chargerProjets: jest.fn(async () => ({ projets: [{ id: 7, titre: 'Projet du cours', rattachement: { type: 'cours', idCours: 2 } }, { id: 8, titre: 'Autre cours', rattachement: { type: 'cours', idCours: 3 } }, { id: 9, titre: 'Annuel', rattachement: { type: 'annuel', nom: 'Robot' } }] })) }));

const { ErreurApi } = require('../src/api/client');
const { chargerProjets } = require('../src/projets/api');
const donnees = require('../src/api/donnees');
const { BIBLIOTHEQUE_DANS_COURS, lireCours, lireListe, lireNouveautes, lireSondages, lireVus } = require('../src/cours/chargerCours');

const MAINTENANT = new Date('2026-12-09T10:00:00Z');
const coupure = () => Promise.reject(new ErreurApi(0, 'Réseau', 'RESEAU'));
const classes = [
  { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 4, nom_groupe: 'Promotion' },
  { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 5, nom_groupe: 'Groupe TD' },
];
const cours = { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', classes: [{ id_groupe: 4, nom_groupe: 'Promotion' }, { id_groupe: 5, nom_groupe: 'Groupe TD' }] };
const espaceDe = (g) => ({ classe: { id_groupe: g, nom_cours: 'Module B', code_cours: 'MOD-B' }, sections: [{ id_section: g, titre: 'Section fictive', supports: [{ id_support: g, type: 'document', titre: 'Support fictif', taille: 1024, createdAt: '2026-12-08T09:00:00Z' }] }] });

beforeEach(() => {
  mockMemoire.clear();
  jest.clearAllMocks();
});

test('la liste réunit les classes d\'un cours, se garde, et pose le repère de visite', async () => {
  donnees.chargerMesCours.mockResolvedValue(classes);
  const lu = await lireListe(MAINTENANT);
  expect(lu.horsLigne).toBe(false);
  expect(lu.cours).toHaveLength(1);
  expect(lu.cours[0].classes.map((c) => c.id_groupe)).toEqual([4, 5]);
  expect(await lireVus()).toEqual({ 2: MAINTENANT.toISOString() });
});

test('sans réseau, la liste vient de la copie avec son heure ; sans copie, l\'erreur remonte', async () => {
  donnees.chargerMesCours.mockImplementation(coupure);
  await expect(lireListe(MAINTENANT)).rejects.toBeInstanceOf(ErreurApi);
  donnees.chargerMesCours.mockResolvedValue(classes);
  await lireListe(MAINTENANT);
  donnees.chargerMesCours.mockImplementation(coupure);
  const copie = await lireListe(new Date('2026-12-10T10:00:00Z'));
  expect(copie).toMatchObject({ horsLigne: true, misAJour: MAINTENANT.toISOString() });
  expect(copie.cours[0].nom_cours).toBe('Module B');
});

test('un cours lit l\'espace de chacune de ses classes ; la Bibliothèque n\'est pas appelée tant que le bloc est caché', async () => {
  donnees.chargerEspaceCours.mockImplementation(async (_, g) => espaceDe(g));
  const lu = await lireCours(cours, MAINTENANT);
  expect(donnees.chargerEspaceCours.mock.calls).toEqual([[2, 4], [2, 5]]);
  expect(lu.espaces.map((e) => e.classe.nom_groupe)).toEqual(['Promotion', 'Groupe TD']);
  expect(lu.espaces[0].cours).toEqual({ nom_cours: 'Module B', code_cours: 'MOD-B' });
  expect(BIBLIOTHEQUE_DANS_COURS).toBe(false);
  expect(donnees.chargerDocumentsCours).not.toHaveBeenCalled();
});

test('une classe refusée est sautée ; toutes refusées sans copie : l\'erreur', async () => {
  donnees.chargerEspaceCours.mockImplementation(async (_, g) => (g === 5 ? Promise.reject(new ErreurApi(403, 'Refusé')) : espaceDe(g)));
  expect((await lireCours(cours, MAINTENANT)).espaces).toHaveLength(1);
  mockMemoire.clear();
  donnees.chargerEspaceCours.mockRejectedValue(new ErreurApi(403, 'Refusé'));
  await expect(lireCours(cours, MAINTENANT)).rejects.toBeInstanceOf(ErreurApi);
});

test('sans réseau, le cours vient de sa copie : titres et poids, sans sondage', async () => {
  donnees.chargerEspaceCours.mockImplementation(async (_, g) => espaceDe(g));
  await lireCours(cours, MAINTENANT);
  donnees.chargerEspaceCours.mockImplementation(coupure);
  const copie = await lireCours(cours, new Date('2026-12-10T10:00:00Z'));
  expect(copie.horsLigne).toBe(true);
  expect(copie.espaces[0].sections[0].supports[0]).toMatchObject({ titre: 'Support fictif', taille: 1024 });
  expect(copie.enseignants).toEqual([{ id_user: 8, prenom: 'Ada', nom: 'Martin' }]);
  expect(copie.annonces[0].titre).toBe('Salle changée');
  expect(chargerProjets).toHaveBeenCalledWith(1, 100);
  expect(copie.projets.map((p) => p.id)).toEqual([7]);
  expect(Object.keys(mockMemoire.get('cours.2').donnees).sort()).toEqual(['annonces', 'devoirs', 'documents', 'enseignants', 'espaces', 'nouveaute', 'projets', 'seances']);
  expect(JSON.stringify(mockMemoire.get('cours.2'))).not.toMatch(/sondage|question/i);
});

test('les sondages des classes sont réunis ; interrupteur éteint ou échec : aucun', async () => {
  donnees.chargerSondages.mockImplementation(async (_, g) => (g === 4 ? { actif: true, sondages: [{ id_sondage: 1 }] } : Promise.reject(new Error('panne'))));
  expect(await lireSondages(cours)).toEqual([{ id_sondage: 1 }]);
  donnees.chargerSondages.mockResolvedValue({ actif: false, sondages: [] });
  expect(await lireSondages(cours)).toEqual([]);
});

test('les nouveautés de la liste comptent les sondages ; un cours en échec garde sa dernière valeur', async () => {
  donnees.chargerEspaceCours.mockImplementation(async (_, g) => espaceDe(g));
  donnees.chargerSondages.mockResolvedValue({ actif: true, sondages: [{ id_sondage: 1, createdAt: '2026-12-09T08:00:00Z' }] });
  expect(await lireNouveautes([cours], MAINTENANT)).toEqual({ 2: '2026-12-09T08:00:00.000Z' });
  donnees.chargerEspaceCours.mockImplementation(coupure);
  expect(await lireNouveautes([cours], MAINTENANT)).toEqual({ 2: '2026-12-09T08:00:00.000Z' });
});

test('la relecture de la liste n\'efface pas la copie que la page du cours a écrite pendant l\'attente', async () => {
  donnees.chargerSondages.mockResolvedValue({ actif: false, sondages: [] });
  let repondre;
  donnees.chargerEspaceCours.mockImplementationOnce(() => new Promise((r) => { repondre = r; })).mockImplementation(async (_, g) => espaceDe(g));
  const comptes = [];
  const relecture = lireNouveautes([cours], MAINTENANT, (id, espaces) => comptes.push([id, espaces.length]));
  await new Promise((r) => setTimeout(r, 0));
  await lireCours(cours, MAINTENANT);
  repondre(espaceDe(4));
  await relecture;
  expect(comptes).toEqual([[2, 2]]);
  expect(mockMemoire.get('cours.2').donnees).toMatchObject({ enseignants: [{ id_user: 8 }], projets: [{ id: 7 }] });
});
