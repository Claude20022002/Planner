// Rôle : devoirs de l'enseignant interrupteur éteint (MOB-16, lot 5a ; réponse 3 du chef) : la fiche de classe reste sans « Devoirs », une adresse qui la demande ouvre les Supports, la fiche d'un devoir renvoie à l'accueil, et rien n'est demandé au serveur.
import { doublerEcrans } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const { DEVOIRS_FICHIER_ACTIFS } = require('../../shared/fonctions.js');
const UneClasse = require('../src/app/classes/[classe]').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const { fr } = require('../src/enseignant/devoirs/textes');

beforeEach(() => {
  client.planner.mockReset();
  client.planner.mockImplementation((chemin) => {
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections: [] });
    if (chemin.endsWith('/eleves')) return Promise.resolve({ etudiants: [] });
    return Promise.resolve([]);
  });
});

test('le drapeau du dépôt est éteint', () => {
  expect(DEVOIRS_FICHIER_ACTIFS).toBe(false);
});

test('pas de pastille « Devoirs », Supports ouverts, aucun appel aux devoirs', async () => {
  Object.assign(parametres, { classe: '3-10', partie: 'devoirs' });
  const rendu = await monter(UneClasse);
  const onglets = rendu.root.findAll((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function');
  expect(onglets.map((n) => n.props.accessibilityLabel)).not.toContain(fr.devoirsEnseignant.partie);
  expect(onglets.find((n) => n.props.accessibilityState?.selected)?.props.accessibilityLabel).toBe('Supports');
  expect(client.planner.mock.calls.some(([c]) => String(c).startsWith('/devoirs'))).toBe(false);
});

test('la fiche d’un devoir ne s’ouvre pas', async () => {
  Object.assign(parametres, { id: '77' });
  const rendu = await monter(FicheDevoir);
  expect(rendu.toJSON()).toBeNull();
  expect(client.planner).not.toHaveBeenCalled();
});
