// Rôle : le QR du direct garde une zone de silence de 4 modules dans le SVG blanc (MOB-23, lot 1, relecture).
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Rect } from 'react-native-svg';
import { matriceQr } from '../src/direct/modulesQr';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }),
}));

const CodeAcces = require('../src/direct/CodeAcces').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const TAILLE_QR = 240;
const LIEN = 'https://ecole.test/quiz/code/ABC234';

test('les modules noirs du QR restent à au moins 4 modules du bord du SVG', () => {
  let rendu;
  act(() => {
    rendu = create(<CodeAcces code="ABC234" lien={LIEN} />);
  });
  const noirs = rendu.root.findAllByType(Rect).filter((n) => n.props.fill === '#000000');
  expect(noirs.length).toBeGreaterThan(0);
  const n = matriceQr(LIEN).length;
  const module = TAILLE_QR / (n + 8);
  const marge = 4 * module;
  const premier = noirs[0].props;
  const dernier = noirs[noirs.length - 1].props;
  expect(premier.x).toBeGreaterThanOrEqual(marge - 1e-6);
  expect(premier.y).toBeGreaterThanOrEqual(marge - 1e-6);
  expect(dernier.x + dernier.width).toBeLessThanOrEqual(TAILLE_QR - marge + 1e-6);
  expect(dernier.y + dernier.height).toBeLessThanOrEqual(TAILLE_QR - marge + 1e-6);
});
