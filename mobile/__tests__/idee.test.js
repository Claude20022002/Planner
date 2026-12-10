// Rôle : dépôt et retrait d'une idée. Hors connexion, l'appel ne part pas.
import fs from 'fs';
import path from 'path';

jest.mock('expo-secure-store', () => ({ WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'u', getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));
jest.mock('../src/api/client', () => ({
  planner: jest.fn(async () => ({})),
  biblio: jest.fn(),
  entetesAuthentifies: () => ({ 'X-Client': 'mobile' }),
  ErreurApi: class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  },
}));

import { planner } from '../src/api/client';
import { chargerFilieres, deposerIdee, retirerIdee } from '../src/api/donnees';
import { cleEchecIdee, preparerDepot, reseauCoupe } from '../src/bibliotheque/idee';

const src = path.join(__dirname, '..', 'src');
const lire = (...morceaux) => fs.readFileSync(path.join(src, ...morceaux), 'utf8');

const IDEE = {
  titre: 'Un robot qui range',
  description: 'Un petit robot qui range une table, avec des capteurs et un programme.',
  niveau: 'L3',
  semaines: '8',
  difficulte: 'facile',
  id_filiere: 3,
};

beforeEach(() => {
  planner.mockReset();
  planner.mockResolvedValue({});
});

test('un formulaire incomplet ne part pas', () => {
  expect(preparerDepot({ ...IDEE, titre: 'Ab' }, { isConnected: true })).toEqual({ envoi: false, cle: 'titre' });
  expect(preparerDepot({ ...IDEE, description: 'Trop court.' }, { isConnected: true }).envoi).toBe(false);
  expect(preparerDepot({ ...IDEE, semaines: '1' }, { isConnected: true }).cle).toBe('semaines');
  expect(preparerDepot({ ...IDEE, difficulte: 'expert' }, { isConnected: true }).cle).toBe('difficulte');
});

test('hors connexion, une idée valide ne part pas', () => {
  expect(reseauCoupe({ isConnected: false })).toBe(true);
  expect(reseauCoupe({ isConnected: true, isInternetReachable: false })).toBe(true);
  expect(reseauCoupe({ isConnected: true, isInternetReachable: null })).toBe(false);
  const coupe = preparerDepot(IDEE, { isConnected: false });
  expect(coupe).toEqual({ envoi: false, cle: 'horsLigne' });
  expect(coupe.corps).toBeUndefined();
});

test('en ligne, le corps reprend les champs nettoyés et la filière', () => {
  expect(preparerDepot({ ...IDEE, titre: '  Un robot qui range  ' }, { isConnected: true })).toEqual({
    envoi: true,
    corps: {
      titre: 'Un robot qui range',
      description: IDEE.description,
      niveau: 'L3',
      semaines: 8,
      difficulte: 'facile',
      id_filiere: 3,
    },
  });
  expect(preparerDepot({ ...IDEE, id_filiere: null, semaines: '', difficulte: '', niveau: '' }, { isConnected: true }).corps).toMatchObject({
    semaines: null,
    difficulte: null,
    niveau: null,
    id_filiere: null,
  });
});

test('le dépôt et le retrait appellent Planner, les filières se lisent page par page', async () => {
  planner.mockResolvedValueOnce({ idee: { id: 7, title: IDEE.titre, mine: true } });
  await expect(deposerIdee({ titre: IDEE.titre })).resolves.toEqual({ id: 7, title: IDEE.titre, mine: true });
  expect(planner).toHaveBeenCalledWith('/idees-projet', { method: 'POST', body: { titre: IDEE.titre } });

  planner.mockResolvedValueOnce({ retire: true });
  await expect(retirerIdee(7)).resolves.toEqual({ retire: true });
  expect(planner).toHaveBeenCalledWith('/idees-projet/7/retrait', { method: 'POST' });

  planner
    .mockResolvedValueOnce({ data: [{ id_filiere: 1, code_filiere: 'A', nom_filiere: 'Alpha', responsables: [] }], pagination: { hasNext: true } })
    .mockResolvedValueOnce({ data: [{ id_filiere: 2, code_filiere: 'B', nom_filiere: 'Bêta' }], pagination: { hasNext: false } });
  await expect(chargerFilieres()).resolves.toEqual([
    { id: 1, code: 'A', nom: 'Alpha' },
    { id: 2, code: 'B', nom: 'Bêta' },
  ]);
  expect(planner).toHaveBeenNthCalledWith(3, '/filieres?page=1&limit=100');
  expect(planner).toHaveBeenNthCalledWith(4, '/filieres?page=2&limit=100');
});

test('une erreur réseau après l’envoi se lit comme hors connexion', () => {
  expect(cleEchecIdee({ code: 'RESEAU' })).toBe('horsLigne');
  expect(cleEchecIdee({ statut: 0 }, 'retrait')).toBe('retraitHorsLigne');
  expect(cleEchecIdee({ statut: 400 }, 'retrait')).toBe('retrait');
  expect(cleEchecIdee({ statut: 500 })).toBe('erreur');
});

test('l’écran n’envoie qu’après le contrôle, et la carte retire seulement une idée à soi', () => {
  const page = lire('app', 'idee.jsx');
  const liste = lire('app', 'idees', 'index.jsx');
  const carte = lire('bibliotheque', 'CarteIdee.jsx');
  expect(page.indexOf('preparerDepot')).toBeGreaterThan(-1);
  expect(page.indexOf('deposerIdee(')).toBeGreaterThan(page.indexOf('if (!prepare.envoi)'));
  expect(page).not.toMatch(/Animated\.View/);
  expect(liste).toMatch(/router\.push\('\/idee'\)/);
  expect(liste).toMatch(/reseauCoupe/);
  expect(liste).toMatch(/retirerIdee\(/);
  expect(carte).toMatch(/idee\.mine && onRetirer/);
});
