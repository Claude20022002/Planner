// Rôle : le passage d'une étape à l'autre (devoir rendu) : fondu et glissement dans le bon sens, rien à l'ouverture, rien en mouvement réduit.
import { create, act } from 'react-test-renderer';
import { Text } from 'react-native';

let mockReduit = false;
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  const entree = (nom) => {
    const e = { nom };
    for (const cle of ['duration', 'easing', 'withInitialValues']) e[cle] = (v) => { e[`_${cle}`] = v; return e; };
    return e;
  };
  return { __esModule: true, default: { View }, Easing: { bezier: () => 0 }, FadeInDown: entree('bas'), FadeInUp: entree('haut'), useReducedMotion: () => mockReduit };
});
const Passage = require('../src/ui/Passage').default;

const entree = (props) => {
  let rendu;
  act(() => { rendu = create(<Passage {...props}><Text>choix</Text></Passage>); });
  const vue = rendu.root.findAll((n) => 'entering' in n.props)[0].props.entering;
  expect(rendu.root.findByType(Text).props.children).toBe('choix');
  act(() => rendu.unmount());
  return vue && { nom: vue.nom, depart: vue._withInitialValues.transform[0].translateY, duree: vue._duration };
};

test('en avançant, l’étape monte ; en revenant, elle descend', () => {
  mockReduit = false;
  expect(entree({ sens: 'avant' })).toEqual({ nom: 'bas', depart: 12, duree: 200 });
  expect(entree({ sens: 'retour' })).toEqual({ nom: 'haut', depart: -12, duree: 200 });
});

test('rien à l’ouverture de l’écran, rien en mouvement réduit', () => {
  mockReduit = false;
  expect(entree({})).toBeUndefined();
  mockReduit = true;
  expect(entree({ sens: 'avant' })).toBeUndefined();
});
