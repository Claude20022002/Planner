// Rôle : la coche d'un envoi, aux endroits laissés pour l'étape 5 (retours d'essai du 28 déc., § 4.3) : message d'un stage, énoncé d'un devoir relu après une coupure, rendu d'un projet suivi d'un mauvais choix. Données fictives.
import { AccessibilityInfo } from 'react-native';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '9' };
const mockReussir = jest.fn();
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('../src/ui/haptique', () => ({ ...jest.requireActual('../src/ui/haptique'), reussir: mockReussir }));
const { act, monter } = doublerEcrans(jest, { parametres });

const client = require('../src/api/client');
const EnvoiReussi = require('../src/ui/EnvoiReussi').default;

let annonce;
beforeEach(() => {
  mockReussir.mockClear();
  client.planner.mockReset();
  annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  annonce.mockClear();
});
const fois = (phrase) => annonce.mock.calls.filter(([dit]) => dit === phrase).length;
const coches = (rendu) => rendu.root.findAllByType(EnvoiReussi).filter((n) => n.props.children).length;
const appuyer = async (rendu, libelle) => {
  await act(async () => { await rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle).at(-1).props.onPress(); });
  await act(async () => {});
};

test.each([['etudiant', 'monStage'], ['referent', 'stagesEncadres']])('message d’un stage, écrit par %s : une coche, une annonce, une vibration ; tout part à la saisie suivante', async (lecteur, espace) => {
  const TX = require('../src/i18n').default.t(`app.${espace}`, { returnObjects: true });
  client.planner.mockImplementation(async (_chemin, options) => (options?.method === 'POST'
    ? { id: 1, role_auteur: lecteur, texte: options.body.texte, envoye_le: '2026-12-28T10:00:00Z' }
    : { total: 0, messages: [], lecture_seule: false }));
  const rendu = await monter(require('../src/stage/FilStage').default, { id: '9', lecteur });
  const ecrire = (texte) => act(async () => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function')[0].props.onChangeText(texte));
  await ecrire('Merci.');
  await appuyer(rendu, TX.envoyer);
  expect([coches(rendu), fois(TX.envoye), mockReussir.mock.calls.length]).toEqual([1, 1, 1]);
  await ecrire('x');
  await ecrire('');
  // Effacer ce qu'on commençait à écrire ne ramène pas l'ancienne coche
  expect([coches(rendu), fois(TX.envoye)]).toEqual([0, 1]);
});

test('énoncé d’un devoir : une relecture coupée puis réussie ne redit pas « joint »', async () => {
  const api = require('../src/enseignant/devoirs/api');
  const envoi = require('../src/enseignant/devoirs/useEnvoiEnonce');
  const TX = require('../src/enseignant/devoirs/textes').fr.devoirsEnseignant;
  const fiche = { devoir: { id: 9, titre: 'TP fictif', date_limite: '2099-01-10T22:59:00.000Z', points_a_verifier: [] }, enonce: null, copies: [] };
  jest.spyOn(envoi, 'choisirEnonce').mockResolvedValue({ uri: 'file:///e.pdf', nom: 'e.pdf', type: 'application/pdf', octets: 10 });
  jest.spyOn(api, 'joindreEnonce').mockResolvedValue({});
  const lire = jest.spyOn(api, 'chargerDevoir').mockResolvedValueOnce(fiche).mockRejectedValueOnce(Object.assign(new Error('panne'), { statut: 500 })).mockResolvedValue(fiche);
  const rendu = await monter(require('../src/app/classe-enseignant/devoir/[id]').default);
  await appuyer(rendu, TX.joindreEnonce);
  expect(texteEcrit(rendu)).toContain(TX.echec);
  const avant = fois(TX.enonceJoint);
  await appuyer(rendu, 'Réessayer');
  expect(lire).toHaveBeenCalledTimes(3);
  expect(texteEcrit(rendu)).toContain('TP fictif');
  expect([coches(rendu), fois(TX.enonceJoint)]).toEqual([0, avant]);
  expect(avant).toBeLessThanOrEqual(1);
});

test('rendu d’un projet : un mauvais fichier choisi ensuite ne laisse pas l’ancienne coche à côté de l’erreur', async () => {
  const depot = require('../src/projets/depot');
  const t = (cle) => require('../src/i18n').default.t(`app.projets.${cle}`);
  jest.spyOn(require('../src/projets/api'), 'chargerProjet').mockResolvedValue({
    projet: { id: 9, titre: 'Projet fictif', description: '', encadrant: null, pieces: [], jalons: [{ id: 3, titre: 'Rapport', date: '2099-05-20', consigne: '' }] }, garde: null,
  });
  jest.spyOn(depot, 'lireTypesJalons').mockResolvedValue([{ id: 3, type: 'fichier' }]);
  jest.spyOn(depot, 'lireMonRendu').mockResolvedValue({ etat: 'a_rendre', peut_rendre: true, rendu: null, etag: null });
  jest.spyOn(depot, 'deposerFichier').mockResolvedValue({});
  jest.spyOn(depot, 'choisirDocument').mockResolvedValueOnce({ uri: 'file:///r.pdf', type: 'application/pdf', octets: 10, nom: 'r.pdf' }).mockRejectedValueOnce(new depot.ChoixRefuse('tropLourd'));
  const rendu = await monter(require('../src/app/projet/[id]').default);
  await act(async () => {});
  await appuyer(rendu, t('choisirFichier'));
  await appuyer(rendu, t('deposer'));
  expect(coches(rendu)).toBe(1);
  await appuyer(rendu, t('choisirFichier'));
  expect(texteEcrit(rendu)).toContain(t('erreurs.tropLourd'));
  expect(coches(rendu)).toBe(0);
});
