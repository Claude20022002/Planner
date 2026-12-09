// Rôle : le restyle des sondages ouverts (avenant 2, § 15.1) garde le comportement : choix en boutons radio, « Répondre » inactif sans choix, merci une fois répondu.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text, View } from 'react-native';

jest.mock('../src/api/donnees', () => ({ repondreSondage: jest.fn(() => Promise.resolve()) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: '#00f', lettre: '#111', lettreAttenuee: '#666' } }) }));
// ui/Appui passe par Reanimated ; ici une simple vue qui garde les propriétés d'accessibilité et l'appui
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return ({ children, className, ...props }) => <Vue {...props}>{children}</Vue>;
});
jest.mock('../src/ui/Icone', () => () => null);
// les icônes Lucide sont en modules ES, que Jest ne charge pas ici
jest.mock('lucide-react-native/icons/circle', () => () => null);
jest.mock('lucide-react-native/icons/circle-dot', () => () => null);
jest.mock('lucide-react-native/icons/vote', () => () => null);
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle }) }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const SondagesOuverts = require('../src/cours/SondagesOuverts').default;
const { repondreSondage } = require('../src/api/donnees');

const ouvert = { id_sondage: 7, question: 'Question fictive ?', a_repondu: false, choix: [{ id_choix: 1, libelle: 'Choix A' }, { id_choix: 2, libelle: 'Choix B' }] };
const monter = (sondages, onRecharger = () => {}) => {
  let rendu;
  act(() => {
    rendu = create(<SondagesOuverts sondages={sondages} onRecharger={onRecharger} />);
  });
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const radios = (rendu) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'radio');
const bouton = (rendu) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'button')[0];

test('un sondage ouvert : la question, un bouton radio par choix, « Répondre » inactif tant que rien n\'est coché', () => {
  const rendu = monter([ouvert]);
  expect(textes(rendu)).toEqual(expect.arrayContaining(['app.sondages.etiquette', 'Question fictive ?', 'Choix A', 'Choix B', 'app.sondages.repondre']));
  expect(radios(rendu).map((r) => r.props.accessibilityLabel)).toEqual(['Choix A', 'Choix B']);
  expect(radios(rendu).every((r) => r.props.accessibilityState.checked === false)).toBe(true);
  expect(bouton(rendu).props.disabled).toBe(true);
  expect(bouton(rendu).props.accessibilityState).toEqual({ disabled: true });
});

test('cocher un choix l\'annonce coché et rend « Répondre » actif ; répondre envoie ce choix puis recharge', async () => {
  const onRecharger = jest.fn();
  const rendu = monter([ouvert], onRecharger);
  act(() => radios(rendu)[1].props.onPress());
  expect(radios(rendu).map((r) => r.props.accessibilityState.checked)).toEqual([false, true]);
  expect(bouton(rendu).props.disabled).toBe(false);
  await act(async () => bouton(rendu).props.onPress());
  expect(repondreSondage).toHaveBeenCalledWith(7, 2);
  expect(onRecharger).toHaveBeenCalled();
});

test('un sondage déjà répondu : le merci, et plus aucun choix ni bouton', () => {
  const rendu = monter([{ ...ouvert, a_repondu: true }]);
  expect(textes(rendu)).toContain('app.sondages.dejaRepondu');
  expect(radios(rendu)).toHaveLength(0);
  expect(bouton(rendu)).toBeUndefined();
});

test('aucun sondage : rien n\'est affiché', () => {
  expect(monter([]).toJSON()).toBeNull();
});
