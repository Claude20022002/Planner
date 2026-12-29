// Rôle : MOB-24 : l'enseignant copie les sections d'une classe vers ses autres groupes du module ; un échec garde ses choix, une réponse perdue invite à recommencer.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (cle, vars = {}) => {
      const { fr } = require('../src/classes/textes');
      const modele = String(cle).replace('app.classes.', '').split('.').reduce((o, k) => o?.[k], fr.classes) ?? cle;
      return String(modele).replace(/\{\{(\w+)\}\}/g, (_, v) => String(vars[v] ?? ''));
    },
  }),
}));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/ui/annoncer', () => ({ annoncer: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/ErreurAction', () => {
  const { Text } = require('react-native');
  return ({ children }) => <Text>{children}</Text>;
});
jest.mock('../src/verre/Defilement', () => ({ children }) => children);
jest.mock('../src/verre/Feuille', () => {
  const { Text, View } = require('react-native');
  return ({ titre, children }) => <View testID="feuille"><Text>{titre}</Text>{children}</View>;
});
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://exemple.test/api', configurationSure: () => true }));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));

const { planner } = require('../src/api/client');
const { annoncer } = require('../src/ui/annoncer');
const CopieSections = require('../src/enseignant/supports/CopieSections').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const OUVRIR = 'Copier vers d’autres groupes';
const COPIER = 'Copier les sections';
const classe = (id_cours, id_groupe, nom_groupe) => ({ id_cours, id_groupe, nom_groupe });
const CLASSES = [classe(2, 10, 'TD 1'), classe(2, 12, 'TD 3'), classe(2, 11, 'TD 2'), classe(3, 13, 'Autre module')];

const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const parLibelle = (rendu, nom) => rendu.root.findAll((n) => n.props.accessibilityLabel === nom && typeof n.props.onPress === 'function')[0];
const toucher = (rendu, nom) => act(async () => { await parLibelle(rendu, nom).props.onPress(); });
const cases = (rendu) => [...new Set(rendu.root.findAll((n) => n.props.accessibilityRole === 'checkbox').map((n) => n.props.accessibilityLabel))];
const ouverte = (rendu) => rendu.root.findAll((n) => n.props.testID === 'feuille').length > 0;
/** `copie` : la réponse du serveur à la copie, ou l'erreur à lever */
const monter = async ({ classes = CLASSES, copie } = {}) => {
  planner.mockImplementation(async (chemin) => {
    const reponse = chemin === '/enseignants/mes-classes' ? classes : copie;
    if (reponse instanceof Error) throw reponse;
    return reponse;
  });
  let rendu;
  await act(async () => { rendu = create(<CopieSections idCours={2} idGroupe={10} />); });
  return rendu;
};
const envois = () => planner.mock.calls.filter(([chemin]) => chemin.endsWith('/sections/copie'));

beforeEach(() => jest.clearAllMocks());

test('sans autre groupe dans le module, ou si les classes ne se lisent pas, rien ne s\'affiche', async () => {
  for (const classes of [[classe(2, 10, 'TD 1'), classe(3, 13, 'Autre module')], [], new Error('hors ligne')]) {
    expect((await monter({ classes })).toJSON()).toBeNull();
  }
});

test('les autres groupes du module, dans l\'ordre ; la copie part vers ceux qui sont cochés, puis son bilan se lit', async () => {
  const rendu = await monter({ copie: { creees: 3, completees: 1, groupes: [] } });
  await toucher(rendu, OUVRIR);
  expect(cases(rendu)).toEqual(['TD 2', 'TD 3']);
  await toucher(rendu, 'TD 2');
  await toucher(rendu, 'TD 3');
  await toucher(rendu, 'TD 2');
  expect(parLibelle(rendu, 'TD 3').props.accessibilityState).toEqual({ checked: true, disabled: false });
  await toucher(rendu, COPIER);
  expect(envois()).toEqual([['/classes/2/10/sections/copie', { method: 'POST', body: { groupes: [12] } }]]);
  expect(ouverte(rendu)).toBe(false);
  expect(textes(rendu)).toContain('Copie terminée. Sections créées : 3. Sections complétées : 1.');
  expect(annoncer).toHaveBeenLastCalledWith('Copie terminée. Sections créées : 3. Sections complétées : 1.');
});

test('les sections laissées telles quelles se disent, même quand rien d\'autre n\'a changé', async () => {
  const rendu = await monter({ copie: { creees: 0, completees: 0, laissees: 2, groupes: [] } });
  await toucher(rendu, OUVRIR);
  await toucher(rendu, 'TD 2');
  await toucher(rendu, COPIER);
  const phrase = 'Copie terminée. Sections créées : 0. Sections complétées : 0. Sections laissées telles quelles : 2. Elles sont cachées ici, mais déjà visibles dans un autre groupe.';
  expect(textes(rendu)).toContain(phrase);
  expect(annoncer).toHaveBeenLastCalledWith(phrase);
});

test('rien à copier se dit', async () => {
  const rendu = await monter({ copie: { creees: 0, completees: 0, groupes: [] } });
  await toucher(rendu, OUVRIR);
  await toucher(rendu, 'TD 2');
  await toucher(rendu, COPIER);
  expect(textes(rendu)).toContain('Rien à copier : ces groupes ont déjà toutes vos sections.');
});

test('sans groupe coché, rien ne part et la feuille le dit', async () => {
  const rendu = await monter();
  await toucher(rendu, OUVRIR);
  await toucher(rendu, COPIER);
  expect(envois()).toEqual([]);
  expect(textes(rendu)).toContain('Choisissez au moins un groupe.');
});

test('dix groupes au plus : le onzième ne se coche pas, un groupe coché se décoche encore', async () => {
  const rendu = await monter({ classes: Array.from({ length: 11 }, (_, i) => classe(2, 20 + i, `TD ${20 + i}`)) });
  await toucher(rendu, OUVRIR);
  for (let i = 0; i < 10; i++) await toucher(rendu, `TD ${20 + i}`);
  expect(parLibelle(rendu, 'TD 30').props.accessibilityState).toEqual({ checked: false, disabled: true });
  expect(parLibelle(rendu, 'TD 20').props.accessibilityState).toEqual({ checked: true, disabled: false });
});

test.each([
  [{ statut: 404 }, 'Les sections n’ont pas été copiées. Vérifiez les groupes choisis, puis réessayez.'],
  [{ statut: 0, code: 'RESEAU' }, 'La copie n’a pas été confirmée. Réessayez : aucune section ne sera en double.'],
  [{ statut: 502 }, 'La copie n’a pas été confirmée. Réessayez : aucune section ne sera en double.'],
])('un échec garde la feuille et les choix (%j)', async (refus, phrase) => {
  const rendu = await monter({ copie: Object.assign(new Error('refus'), refus) });
  await toucher(rendu, OUVRIR);
  await toucher(rendu, 'TD 2');
  await toucher(rendu, COPIER);
  expect(textes(rendu)).toContain(phrase);
  expect(parLibelle(rendu, 'TD 2').props.accessibilityState.checked).toBe(true);
});
