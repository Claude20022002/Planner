// Rôle : page d'un cours (COU-20) : l'étudiant inscrit dans deux groupes signale dans celui du lien ; données fictives.
import { doublerEcrans } from '../aides-test/ecrans';

const parametres = {};
const { monter } = doublerEcrans(jest, { routeur: {}, parametres });
const mockPerdu = jest.fn(() => null);
jest.doMock('../src/cours/JeSuisPerdu', () => ({ __esModule: true, default: mockPerdu }));
jest.doMock('../src/cours/ouvrirSupport', () => ({ ouvrirSupport: jest.fn(), ouvrirDocumentBibliotheque: jest.fn() }));
jest.doMock('../src/seance/ouvrir', () => ({ ouvrirSeance: jest.fn() }));
const ETAT = { chargement: false, erreur: false, horsLigne: false, rafraichit: false };
const classes = [4, 9].map((id_groupe) => ({ id_groupe, nom_groupe: `Groupe ${id_groupe}`, questions_actives: false }));
jest.doMock('../src/cours/useCours', () => ({
  useCoursDeLaListe: () => ({ cours: { id_cours: 2, code_cours: 'MOD-2', nom_cours: 'Bases de données', classes, enseignants: [] }, introuvable: false }),
  useEspaceCours: () => ({ donnees: null, sondages: [], vuLe: null, etat: ETAT, recharger: jest.fn(), tirer: jest.fn(), rechargerSondages: jest.fn() }),
}));
const PageDuCours = require('../src/app/cours/[classe]').default;

test.each([
  ['2-9', 9, 'le groupe du lien'],
  ['2', 4, 'le cours entier : le premier groupe'],
  ['2-77', 4, 'un groupe qui n’est pas le sien : le premier groupe'],
])('%s ouvre « Je suis perdu » pour le groupe %i (%s)', async (classe, idGroupe) => {
  parametres.classe = classe;
  await monter(PageDuCours);
  expect(mockPerdu.mock.lastCall[0]).toMatchObject({ idCours: 2, idGroupe });
});
