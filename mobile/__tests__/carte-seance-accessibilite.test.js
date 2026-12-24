// Rôle : accessibilité de la carte de séance de l'enseignant (MOB-16, lot 1b ; revue d'accessibilité de la nuit
// du 24 déc.). M1 : le bouton « Actions de la séance » est hors de la zone touchable de la carte, donc atteint
// par le lecteur d'écran (WCAG 4.1.2 et 2.1.1). M2 : chaque bouton nomme sa séance.
import { aujourdhui } from '../../shared/dates.js';

let session = null;
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn(() => Promise.resolve([])) }));
const { doublerEcrans } = require('../aides-test/ecrans');
const { monter } = doublerEcrans(jest, { routeur: {}, parametres: {} });

const i18n = require('../src/i18n').default;
const CarteSeance = require('../src/semaine/CarteSeance').default;
const { textesSeance } = require('../src/enseignant/seance/textes');

const TX = textesSeance('fr');
const seance = (extra = {}) => {
  const date = aujourdhui();
  return {
    id: 12, course: 'Cours fictif', courseCode: 'MOD-A', courseType: 'CM', group: 'Groupe TD1', date,
    startLabel: '09:00', endLabel: '10:00', room: 'B12', teacher: 'M. Essai', teacherId: 7, status: 'planifie', ...extra,
  };
};

/** Éléments natifs qu'un lecteur d'écran lit comme un seul bouton (Pressable rendu, rôle « button ») */
const zonesBouton = (rendu) => rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button');
const estActions = (n) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith(TX.actions);

beforeEach(() => {
  session = { utilisateur: { id_user: 7 }, role: 'enseignant' };
  i18n.changeLanguage('fr');
});

test('M1 : le bouton des actions n’est pas dans la zone touchable de la carte', async () => {
  const rendu = await monter(CarteSeance, { seance: seance(), onPress: jest.fn() });
  const zones = zonesBouton(rendu);
  const actions = zones.filter(estActions);
  const carte = zones.filter((n) => !estActions(n));
  expect(actions).toHaveLength(1);
  expect(carte).toHaveLength(1);
  // Aucune des deux zones ne contient l'autre : chacune est un arrêt du lecteur d'écran
  expect(carte[0].findAll((n) => n === actions[0])).toHaveLength(0);
  expect(actions[0].findAll((n) => n === carte[0])).toHaveLength(0);
});

test('M1 : un étudiant n’a toujours qu’une zone, la carte', async () => {
  session = { utilisateur: { id_user: 9 }, role: 'etudiant' };
  const rendu = await monter(CarteSeance, { seance: seance(), onPress: jest.fn() });
  expect(zonesBouton(rendu)).toHaveLength(1);
  expect(zonesBouton(rendu).filter(estActions)).toHaveLength(0);
});

test('M2 : chaque bouton des actions nomme sa séance', async () => {
  const rendu = await monter(CarteSeance, { seance: seance({ course: 'Cours B', group: 'Groupe TD2' }), onPress: jest.fn() });
  expect(zonesBouton(rendu).filter(estActions).map((n) => n.props.accessibilityLabel)).toEqual([`${TX.actions}, Cours B, Groupe TD2`]);
});
