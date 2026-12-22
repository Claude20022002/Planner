// Rôle : D1, le Compte d'un compte connecté ouvre l'écran du mot de passe, au lieu de renvoyer à l'accueil.
import { doublerEcrans, texteEcrit, bouton } from '../aides-test/ecrans';

const mockAuth = { etat: 'connecte', utilisateur: { id_user: 7, role: 'etudiant' }, deconnexion: jest.fn() };
jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuth,
  ErreurConnexion: class extends Error {},
}));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message || '');
      this.statut = statut;
      this.code = code;
    }
  }
  return { ErreurApi, planner: jest.fn() };
});
jest.mock('../src/compte/PhotoProfil', () => () => null);
jest.mock('../src/compte/GroupeAlertes', () => {
  const { View } = require('react-native');
  return ({ children }) => <View>{children}</View>;
});
jest.mock('../src/compte/GroupeCarriere', () => () => null);
jest.mock('../src/compte/GroupeSurLeWeb', () => () => null);
jest.mock('../src/etudes/justificatifsC', () => ({ sonderAbsences: jest.fn(async () => false) }));
jest.mock('../src/agenda', () => ({ ajouterAuCalendrier: jest.fn(async () => {}) }));
jest.mock('../src/ui/haptique', () => ({ changerHaptique: jest.fn(), haptiqueActif: () => false }));
jest.mock('../src/ui/reglagePieces', () => ({ changerReglagePieces: jest.fn(), toujoursTelecharger: () => false }));
jest.mock('../src/verre/Verre', () => ({ useMargeOnglets: () => 0 }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.0.0' } }));

const routeur = {};
const parametres = {};
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
const { planner, ErreurApi } = require('../src/api/client');

const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const ecrire = (rendu, libelle, valeur) => act(async () => champ(rendu, libelle).props.onChangeText(valeur));
const toucher = (rendu, libelle) => act(async () => bouton(rendu, libelle).props.onPress());

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.etat = 'connecte';
  Object.keys(parametres).forEach((cle) => { delete parametres[cle]; });
  planner.mockResolvedValue({});
});

test('depuis le Compte, connecté, la ligne Mot de passe ouvre l’écran du compte, pas celui du premier accès', async () => {
  const rendu = await monter(require('../src/app/(onglets)/compte').default);
  await toucher(rendu, 'Mot de passe. Choisissez un nouveau mot de passe.');
  expect(routeur.push).toHaveBeenCalledWith('/compte/mot-de-passe');
  expect(routeur.push).not.toHaveBeenCalledWith('/changer-mot-de-passe');
});

test('connecté, l’écran du mot de passe s’affiche au lieu de renvoyer à l’accueil', async () => {
  const rendu = await monter(require('../src/app/compte/mot-de-passe').default);
  const lu = texteEcrit(rendu);
  expect(lu).toContain('Mot de passe actuel');
  expect(lu).toContain('Nouveau mot de passe');
  expect(lu).toContain('Confirmez le nouveau mot de passe');
  expect(lu).not.toContain('mot de passe provisoire');
});

test('succès : retour au Compte, qui montre le message', async () => {
  const ecran = await monter(require('../src/app/compte/mot-de-passe').default);
  await ecrire(ecran, 'Mot de passe actuel', 'Phrase actuelle 12');
  await ecrire(ecran, 'Nouveau mot de passe', 'Nouvelle phrase 12');
  await ecrire(ecran, 'Confirmez le nouveau mot de passe', 'Nouvelle phrase 12');
  await toucher(ecran, 'Enregistrer');
  expect(planner).toHaveBeenCalledWith('/auth/change-password', {
    method: 'POST',
    body: { current_password: 'Phrase actuelle 12', password: 'Nouvelle phrase 12' },
  });
  expect(routeur.replace).toHaveBeenCalledWith({ pathname: '/compte', params: { motDePasseChange: '1' } });

  parametres.motDePasseChange = '1';
  const compte = await monter(require('../src/app/(onglets)/compte').default);
  expect(texteEcrit(compte)).toContain('Votre mot de passe est changé. Vos autres appareils sont déconnectés.');
});

test('refus : le message s’affiche et la saisie reste dans les champs', async () => {
  planner.mockRejectedValueOnce(new ErreurApi(400, 'Mot de passe actuel incorrect', 'MOT_DE_PASSE_ACTUEL_INCORRECT'));
  const rendu = await monter(require('../src/app/compte/mot-de-passe').default);
  await ecrire(rendu, 'Mot de passe actuel', 'mauvais-actuel');
  await ecrire(rendu, 'Nouveau mot de passe', 'Nouvelle phrase 12');
  await ecrire(rendu, 'Confirmez le nouveau mot de passe', 'Nouvelle phrase 12');
  await toucher(rendu, 'Enregistrer');
  expect(texteEcrit(rendu)).toContain('Le mot de passe actuel n’est pas le bon.');
  expect(champ(rendu, 'Mot de passe actuel').props.value).toBe('mauvais-actuel');
  expect(champ(rendu, 'Nouveau mot de passe').props.value).toBe('Nouvelle phrase 12');
  expect(routeur.replace).not.toHaveBeenCalled();
});
