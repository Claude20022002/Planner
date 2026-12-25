// Rôle : onglet Services de Mon service (MOB-23, lot 2) : accepter part une fois, refuser exige le motif avant tout appel, refus du serveur affichés, hors ligne rien ne part, pas de bouton sur un service traité, textes anglais.
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

let session = { utilisateur: { id_user: 7, statut: 'permanent' }, role: 'enseignant' };
const routeur = {};
const parametres = {};
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const reseau = require('expo-network');
const i18n = require('../src/i18n').default;
const MonService = require('../src/app/service/index').default;
const { fr, en } = require('../src/enseignant/service/textes');

const SERVICE = (id, statut, extra = {}) => ({
  id_enseignement: id, id_user: 7, statut_service: statut, role: 'principal', heures: null, motif_refus: null,
  enseignement: {
    libelle: null, heures_prevues: 24,
    composante: { type: 'TD', cours: { nom_cours: `Module ${id}`, code_cours: `MOD${id}`, semestre: 'S1', filiere: { code_filiere: 'FIL' } } },
    groupes: [{ nom_groupe: 'Groupe A', effectif: 20 }],
  },
  ...extra,
});

let services;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/services/mes-services') return Promise.resolve(services);
    if (chemin === '/enseignants/7/charge') return Promise.resolve({ annee: { libelle: '2026-2027' }, heures_acceptees: 48, heures_proposees: 24, service_du: 192 });
    if (chemin === '/disponibilites/enseignant/7') return Promise.resolve([]);
    if (chemin === '/demandes-report/enseignant/7') return Promise.resolve([]);
    if (chemin.endsWith('/reponse') && options.method === 'PATCH') return Promise.resolve({ message: 'ok' });
    return Promise.reject(Object.assign(new Error('inattendu'), { statut: 500 }));
  });
};
const appelsReponse = () => client.planner.mock.calls.filter(([chemin]) => chemin.endsWith('/reponse'));
/** Le bouton de la feuille porte exactement « Refuser » : le plus profond, jamais celui de la carte */
const envoiRefus = (rendu) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === fr.refuser);
  return trouves[trouves.length - 1];
};
const refuserDansLaFeuille = async (rendu) => { await act(async () => { envoiRefus(rendu).props.onPress(); }); await act(async () => {}); };
const appuyer = async (rendu, libelle) => { await act(async () => { bouton(rendu, libelle).props.onPress(); }); await act(async () => {}); };

beforeEach(() => {
  services = [SERVICE(1, 'propose'), SERVICE(2, 'accepte'), SERVICE(3, 'refuse', { motif_refus: 'Emploi du temps plein' })];
  client.planner.mockReset();
  serveur();
  reseau.useNetworkState.mockImplementation(() => ({ isConnected: true }));
  i18n.changeLanguage('fr');
});

test('la liste montre la charge, le compte à traiter, les sections et le motif d’un refus', async () => {
  const rendu = await monter(MonService);
  const texte = texteEcrit(rendu);
  expect(texte).toContain('Ma charge 2026-2027');
  expect(texte).toContain(fr.aTraiter(1));
  expect(texte).toContain('À répondre · 1');
  expect(texte).toContain('Acceptés · 1');
  expect(texte).toContain(fr.refusParce('Emploi du temps plein'));
  expect(texte).toContain('24 h · 20 étudiants');
});

test('accepter appelle la route du site une seule fois, puis recharge', async () => {
  const rendu = await monter(MonService);
  await appuyer(rendu, fr.accepterQuoi('Module 1, TD'));
  expect(appelsReponse()).toEqual([['/services/1/reponse', { method: 'PATCH', body: { statut: 'accepte' } }]]);
  expect(texteEcrit(rendu)).toContain(fr.accepte);
  expect(client.planner.mock.calls.filter(([c]) => c === '/services/mes-services')).toHaveLength(2);
});

test('un service accepté ou refusé n’a pas de bouton', async () => {
  const rendu = await monter(MonService);
  expect(bouton(rendu, fr.accepterQuoi('Module 2, TD'))).toBeUndefined();
  expect(bouton(rendu, fr.refuserQuoi('Module 3, TD'))).toBeUndefined();
});

test('refuser exige le motif avant tout appel, puis envoie le motif nettoyé', async () => {
  const rendu = await monter(MonService);
  await appuyer(rendu, fr.refuserQuoi('Module 1, TD'));
  await refuserDansLaFeuille(rendu);
  expect(appelsReponse()).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(fr.motifRequis);
  const champ = rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === fr.motif)[0];
  await act(async () => { champ.props.onChangeText('  Déjà complet  '); });
  await refuserDansLaFeuille(rendu);
  expect(appelsReponse()).toEqual([['/services/1/reponse', { method: 'PATCH', body: { statut: 'refuse', motif: 'Déjà complet' } }]]);
  expect(texteEcrit(rendu)).toContain(fr.refuse);
});

test('le refus du serveur s’affiche et le motif saisi reste', async () => {
  const rendu = await monter(MonService);
  client.planner.mockImplementation((chemin) => (chemin.endsWith('/reponse')
    ? Promise.reject(Object.assign(new Error('Erreur de validation'), { statut: 400 }))
    : Promise.resolve([])));
  await appuyer(rendu, fr.refuserQuoi('Module 1, TD'));
  const champ = () => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === fr.motif)[0];
  await act(async () => { champ().props.onChangeText('Déjà complet'); });
  await refuserDansLaFeuille(rendu);
  expect(texteEcrit(rendu)).toContain(fr.refuse400);
  expect(champ().props.value).toBe('Déjà complet');
});

test('hors ligne, accepter ne part pas et l’écran le dit', async () => {
  const rendu = await monter(MonService);
  reseau.useNetworkState.mockImplementation(() => ({ isConnected: false }));
  await act(async () => { rendu.update(require('react').createElement(MonService)); });
  await appuyer(rendu, fr.accepterQuoi('Module 1, TD'));
  expect(appelsReponse()).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(fr.horsLigne);
});

test('hors ligne à l’ouverture, l’écran le dit et propose de réessayer', async () => {
  client.planner.mockImplementation(() => Promise.reject(Object.assign(new Error('Réseau indisponible'), { statut: 0, code: 'RESEAU' })));
  const rendu = await monter(MonService);
  expect(texteEcrit(rendu)).toContain(fr.horsLigneLecture);
  expect(parEtiquette(rendu, fr.reessayer).length).toBeGreaterThan(0);
});

test('en anglais, les textes viennent du paquet anglais', async () => {
  i18n.changeLanguage('en');
  const rendu = await monter(MonService);
  const texte = texteEcrit(rendu);
  expect(texte).toContain(en.aTraiter(1));
  expect(texte).toContain('To answer · 1');
  expect(bouton(rendu, en.accepterQuoi('Module 1, TD'))).toBeDefined();
});
