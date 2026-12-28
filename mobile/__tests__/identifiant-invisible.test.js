// Rôle : un identifiant collé avec un caractère invisible (essai iPhone du 28 déc.) : retiré avant l'envoi, à la connexion et au mot de passe oublié ; le mot de passe part tel qu'il est saisi.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';
import { identifiantPropre } from '../src/auth/regles';

const mockConnexion = jest.fn(async () => ({}));
const mockPlanner = jest.fn(async () => ({}));
jest.mock('../src/auth/AuthContext', () => ({ ErreurConnexion: class extends Error {}, useAuth: () => ({ etat: 'deconnecte', connexion: mockConnexion, verifierCode: jest.fn() }) }));
jest.mock('../src/config', () => ({ ...jest.requireActual('../src/config'), origine: () => 'https://ecole.exemple.org' }));
jest.mock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), ErreurApi: Error }));
const { act, monter } = doublerEcrans(jest, {});

const Connexion = require('../src/app/connexion').default;
const MotDePasseOublie = require('../src/app/mot-de-passe-oublie').default;

const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const ecrire = (rendu, libelle, valeur) => act(async () => champ(rendu, libelle).props.onChangeText(valeur));
const toucher = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });

beforeEach(() => jest.clearAllMocks());

describe('identifiantPropre', () => {
  test.each(['\uFFFC', '\uFEFF', '\u200B', '\u200F', '\u202A', '\u202E', '\u2060', '\u2069'])('retire le caractère invisible, où qu’il soit (%#)', (c) => {
    expect(identifiantPropre(`${c}demo${c}.eleve ${c}`)).toBe('demo.eleve');
  });
  test('garde les lettres accentuées et arabes, et tout ce qui se voit', () => {
    for (const texte of ['élève.noël', 'طالب', 'demo-1_b@ecole.exemple.org']) expect(identifiantPropre(` ${texte} `)).toBe(texte);
  });
  test('rien de lisible : vide', () => {
    for (const texte of [' \uFFFC ', '', null, undefined]) expect(identifiantPropre(texte)).toBe('');
  });
});

test('connexion : l’identifiant part sans U+FFFC, le mot de passe part intact', async () => {
  const rendu = await monter(Connexion);
  await ecrire(rendu, 'Identifiant', 'demo.eleve\uFFFC');
  await ecrire(rendu, 'Mot de passe', ' secret\u200B-demo ');
  await toucher(rendu, 'Se connecter');
  expect(mockConnexion).toHaveBeenCalledWith('demo.eleve', ' secret\u200B-demo ');
});

test('connexion : un identifiant fait du seul caractère invisible est dit manquant, sans envoi', async () => {
  const rendu = await monter(Connexion);
  await ecrire(rendu, 'Identifiant', '\uFFFC');
  await ecrire(rendu, 'Mot de passe', 'secret-demo');
  await toucher(rendu, 'Se connecter');
  expect(mockConnexion).not.toHaveBeenCalled();
  expect(champ(rendu, 'Identifiant').props.accessibilityHint).toBeTruthy();
});

test('mot de passe oublié : la demande part avec l’identifiant propre', async () => {
  const { fr } = require('../src/auth/textes');
  const rendu = await monter(MotDePasseOublie);
  await ecrire(rendu, 'Identifiant', 'demo.eleve\uFFFC');
  await toucher(rendu, fr.oubli.demander);
  expect(mockPlanner).toHaveBeenCalledWith('/auth/forgot-password', { method: 'POST', body: { identifiant: 'demo.eleve' }, auth: false });
  expect(texteEcrit(rendu)).toContain(fr.oubli.envoye);
});
