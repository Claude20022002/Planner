// Rôle : changer de mois en glissant le calendrier (essai du 28 déc.) : le sens, les petits gestes, le premier et le dernier mois, la lecture de droite à gauche, avec et sans animation.
import { I18nManager } from 'react-native';
import { bouton, doublerEcrans, parRole } from '../aides-test/ecrans';

const { act, monter } = doublerEcrans(jest, {});
const reanimated = require('react-native-reanimated');
const { usePanGesture } = require('react-native-gesture-handler');
const ChampDate = require('../src/formulaire/ChampDate').default;
const { sensDuGlisse } = require('../src/formulaire/useGlisseMois');

const ouvrir = async (props) => {
  const rendu = await monter(ChampDate, { libelle: 'Date', valeur: '2027-03-15', onChoisir: jest.fn(), ...props });
  await act(async () => { bouton(rendu, 'Date, 15 mars 2027').props.onPress(); });
  return rendu;
};
const mois = (rendu) => parRole(rendu, 'header').map((n) => [n.props.children].flat().join('')).find((texte) => /\d{4}/.test(texte));
/** Le geste du calendrier, tel qu'il vient d'être donné : ceux de la feuille partent vers le bas */
const geste = () => usePanGesture.mock.calls.map(([g]) => g).filter((g) => g.activeOffsetX).at(-1);
const glisser = (dx, { vx = 0, canceled = false } = {}) => act(async () => {
  const e = { translationX: dx, translationY: 0, velocityX: vx, velocityY: 0, canceled };
  geste().onUpdate(e);
  geste().onDeactivate(e);
});

beforeEach(() => usePanGesture.mockClear());
afterEach(() => { I18nManager.isRTL = false; });

test('vers la gauche, le mois suivant ; vers la droite, le précédent ; les flèches restent', async () => {
  const rendu = await ouvrir();
  expect(mois(rendu)).toBe('mars 2027');
  await glisser(-120);
  expect(mois(rendu)).toBe('avril 2027');
  await glisser(120);
  await glisser(120);
  expect(mois(rendu)).toBe('février 2027');
  await act(async () => { bouton(rendu, 'Mois suivant').props.onPress(); });
  expect(mois(rendu)).toBe('mars 2027');
});

test('un petit geste, un geste repris ou un doigt qui revient ne changent rien ; un geste vif suffit', async () => {
  const rendu = await ouvrir();
  await glisser(-30);
  await glisser(-120, { canceled: true });
  await glisser(-120, { vx: 300 });
  expect(mois(rendu)).toBe('mars 2027');
  await glisser(-30, { vx: -900 });
  expect(mois(rendu)).toBe('avril 2027');
});

test('le geste ne part que de côté : dès que le doigt descend, la feuille le reprend', async () => {
  await ouvrir();
  const { activeOffsetX, failOffsetY } = geste();
  const feuille = usePanGesture.mock.calls.map(([g]) => g).find((g) => g.activeOffsetY);
  expect(activeOffsetX).toEqual(feuille.failOffsetX);
  expect(failOffsetY).toEqual(feuille.activeOffsetY);
});

test('on ne passe ni avant le premier mois permis ni après le dernier, au doigt comme aux flèches', async () => {
  const rendu = await ouvrir({ min: '2027-03-10', max: '2027-04-20' });
  const eteinte = (libelle) => bouton(rendu, libelle).props.disabled;
  expect([eteinte('Mois précédent'), eteinte('Mois suivant')]).toEqual([true, false]);
  await glisser(120);
  expect(mois(rendu)).toBe('mars 2027');
  await glisser(-120);
  await glisser(-120);
  expect(mois(rendu)).toBe('avril 2027');
  expect([eteinte('Mois précédent'), eteinte('Mois suivant')]).toEqual([false, true]);
  const jour = (n) => rendu.root.findAll((x) => typeof x.props.onPress === 'function' && new RegExp(` ${n} avril 2027$`).test(x.props.accessibilityLabel ?? ''))[0];
  expect([jour(20).props.disabled, jour(21).props.disabled]).toEqual([false, true]);
});

test('ouvert hors des bornes, le calendrier laisse revenir vers elles ; sans borne, aucune flèche n’est éteinte', async () => {
  const etats = (rendu) => ['Mois précédent', 'Mois suivant'].map((l) => bouton(rendu, l).props.accessibilityState.disabled);
  const tot = await ouvrir({ min: '2027-05-10' });
  expect(etats(tot)).toEqual([true, false]);
  await glisser(-120);
  expect(mois(tot)).toBe('avril 2027');
  const tard = await ouvrir({ max: '2027-01-20' });
  expect(etats(tard)).toEqual([false, true]);
  await glisser(120);
  expect(mois(tard)).toBe('février 2027');
  expect(etats(await ouvrir())).toEqual([false, false]);
});

test('de droite à gauche, le sens s’inverse', async () => {
  I18nManager.isRTL = true;
  const rendu = await ouvrir();
  await glisser(120);
  expect(mois(rendu)).toBe('avril 2027');
  expect(sensDuGlisse({ dx: -120, vx: 0, rtl: true })).toBe(-1);
});

test('avec le mouvement, le mois sort puis le voisin entre ; en mouvement réduit, rien ne s’anime', async () => {
  const reduit = await ouvrir();
  reanimated.withTiming.mockClear();
  await glisser(-120);
  expect(mois(reduit)).toBe('avril 2027');
  expect(reanimated.withTiming).not.toHaveBeenCalled();

  const [reduire, minuter] = [reanimated.useReducedMotion, reanimated.withTiming.getMockImplementation()];
  reanimated.useReducedMotion = () => false;
  reanimated.withTiming.mockImplementation((valeur, _reglage, fin) => { fin?.(true); return valeur; });
  try {
    const rendu = await ouvrir();
    reanimated.withTiming.mockClear();
    await glisser(-120);
    expect(mois(rendu)).toBe('avril 2027');
    const cibles = reanimated.withTiming.mock.calls.map(([valeur]) => valeur);
    expect(cibles).toHaveLength(2);
    expect(cibles[0]).toBeLessThan(0);
    expect(cibles[1]).toBe(0);
  } finally {
    reanimated.useReducedMotion = reduire;
    reanimated.withTiming.mockImplementation(minuter);
  }
});
