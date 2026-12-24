// Rôle : écrire une annonce au groupe depuis le téléphone (MOB-23, lot 1) ; le 429 du plafond se dit en clair.
import { ecrireAnnonceClasse, phrasePlafond } from '../src/classes/annonces';

jest.mock('../src/config', () => ({
  apiPlanner: () => 'https://ecole.test/api',
  configurationSure: () => true,
}));
jest.mock('../src/justificatifs/lecture', () => ({
  lireFichierLocal: jest.fn(async () => new Blob(['%PDF'])),
}));
jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
  renouvelerJetons: jest.fn(),
  entetesAuthentifies: () => ({ Authorization: 'Bearer jeton', 'X-Client': 'mobile' }),
  ErreurApi: class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  },
}));

const { planner, ErreurApi } = require('../src/api/client');

beforeEach(() => planner.mockReset());

test('l’annonce vise le groupe de la classe', async () => {
  planner.mockResolvedValueOnce({ id: 4, destinataires: 12 });
  const creee = await ecrireAnnonceClasse({
    idGroupe: 10,
    titre: 'Salle changée',
    corps: 'Le TD passe en B12.',
    envoyerEmail: false,
  });
  expect(planner).toHaveBeenCalledWith('/annonces', {
    method: 'POST',
    body: { titre: 'Salle changée', corps: 'Le TD passe en B12.', portee: 'groupe', id_cible: 10, public: 'etudiants', envoyer_email: false },
  });
  expect(creee.id).toBe(4);
});

test('le plafond de 20 courriels par jour se dit en clair', async () => {
  planner.mockRejectedValueOnce(new ErreurApi(429, 'Plafond', 'ANNONCES_EMAIL_QUOTA'));
  await expect(ecrireAnnonceClasse({
    idGroupe: 10, titre: 'Rappel', corps: 'Devoir demain.', envoyerEmail: true,
  })).rejects.toMatchObject({ statut: 429, code: 'ANNONCES_EMAIL_QUOTA' });
  expect(phrasePlafond('fr')).toMatch(/20/);
  expect(phrasePlafond('en')).toMatch(/20/);
});
