// Rôle : fil entre le référent et l'étudiant (MOB-23, lot 3) : « Commenter » amorce le texte, rien ne part hors connexion, une réponse perdue ne double pas le message, et la clôture laisse lire. Données fictives.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { parametres });

const Network = require('expo-network');
const i18n = require('../src/i18n').default;
const { fr } = require('../src/enseignant/stages/textes');
i18n.addResourceBundle('fr', 'translation', { app: fr }, true, true);
const client = require('../src/api/client');
const Echanges = require('../src/app/stages-encadres/echanges').default;

const TX = fr.stagesEncadres;
const message = (id, texte, role = 'etudiant') => ({ id, role_auteur: role, texte, envoye_le: '2026-12-20T09:00:00Z', cle_client: `cle-${id}` });
const refus = (statut, code) => Object.assign(new Error('refus'), { statut, code });

let pages;
let envoi;
const envois = () => client.planner.mock.calls.filter(([, o]) => o?.method === 'POST');
const lectures = () => client.planner.mock.calls.filter(([, o]) => !o?.method).map(([c]) => c);
const champ = (rendu) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.message)[0];
const ecrire = (rendu, texte) => act(async () => champ(rendu).props.onChangeText(texte));
const envoyer = async (rendu) => {
  await act(async () => bouton(rendu, TX.envoyer).props.onPress());
  await act(async () => {});
};
const ouvrir = (params = {}) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, { id: '9', ...params });
  return monter(Echanges);
};

beforeEach(() => {
  pages = { 1: { total: 1, messages: [message(1, 'Bonjour, voici mon plan.')], lecture_seule: false } };
  envoi = async (corps) => message(50, corps.texte, 'referent');
  Network.getNetworkStateAsync.mockResolvedValue({ isConnected: true });
  client.planner.mockReset().mockImplementation(async (chemin, options) => {
    if (options?.method === 'POST') return envoi(options.body);
    const page = pages[/page=(\d+)/.exec(chemin)[1]];
    if (page instanceof Error) throw page;
    return page;
  });
});

test('« Commenter » le rapport amorce le texte ; le message part dans le fil, et le reçu ne parle pas de la remise', async () => {
  const rendu = await ouvrir({ sujet: 'rapport' });
  expect(champ(rendu).props.value).toBe('Rapport : ');
  expect(texteEcrit(rendu)).toContain(TX.messageAide);
  await ecrire(rendu, 'Rapport : précisez la méthode.');
  await envoyer(rendu);
  expect(envois()).toEqual([['/conventions-stage/9/messages', { method: 'POST', body: { texte: 'Rapport : précisez la méthode.', cle_client: expect.stringMatching(/^[A-Za-z0-9._-]{8,64}$/) } }]]);
  const lu = texteEcrit(rendu);
  expect(lu).toContain('Message envoyé à l’étudiant.');
  expect(lu).toContain('Rapport : précisez la méthode.');
  expect(lu).not.toMatch(/Rapport commenté/i);
  expect(champ(rendu).props.value).toBe('');
});

test('un sujet inconnu dans l’adresse n’amorce rien', async () => {
  expect(champ(await ouvrir({ sujet: 'autre' })).props.value).toBe('');
});

test('texte vide, ou amorce seule : refusé sans appel', async () => {
  const rendu = await ouvrir({ sujet: 'rapport' });
  await envoyer(rendu);
  expect(texteEcrit(rendu)).toContain(TX.refus.vide);
  await ecrire(rendu, '   ');
  await envoyer(rendu);
  expect(envois()).toHaveLength(0);
});

test('hors connexion : rien ne part, le texte reste', async () => {
  Network.getNetworkStateAsync.mockResolvedValue({ isConnected: false });
  const rendu = await ouvrir();
  await ecrire(rendu, 'Bon travail.');
  await envoyer(rendu);
  expect(envois()).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(TX.refus.horsLigne);
  expect(champ(rendu).props.value).toBe('Bon travail.');
});

test('réponse perdue : texte gardé, même clé au nouvel essai ; texte changé, clé nouvelle', async () => {
  envoi = async () => { throw refus(0, 'RESEAU'); };
  const rendu = await ouvrir();
  await ecrire(rendu, 'Bon travail.');
  await envoyer(rendu);
  expect(texteEcrit(rendu)).toContain(TX.refus.nonConfirme);
  expect(champ(rendu).props.value).toBe('Bon travail.');
  await envoyer(rendu);
  await ecrire(rendu, 'Très bon travail.');
  await envoyer(rendu);
  const cles = envois().map(([, o]) => o.body.cle_client);
  expect(cles[1]).toBe(cles[0]);
  expect(cles[2]).not.toBe(cles[0]);
});

test('le même texte envoyé deux fois avec succès fait deux messages', async () => {
  const rendu = await ouvrir();
  for (let i = 0; i < 2; i += 1) {
    await ecrire(rendu, 'Bien reçu.');
    await envoyer(rendu);
  }
  const cles = envois().map(([, o]) => o.body.cle_client);
  expect(new Set(cles).size).toBe(2);
});

test('fil clos : lecture seule, sans champ ; clos pendant l’écriture : la phrase, et le texte reste', async () => {
  pages[1].lecture_seule = true;
  const clos = await ouvrir();
  expect(texteEcrit(clos)).toContain('Bonjour, voici mon plan.');
  expect(texteEcrit(clos)).toContain(TX.filClos);
  expect(champ(clos)).toBeUndefined();

  pages[1].lecture_seule = false;
  envoi = async () => { throw refus(409, 'ECHANGES_CLOS'); };
  const rendu = await ouvrir();
  await ecrire(rendu, 'Dernier mot.');
  await envoyer(rendu);
  expect(texteEcrit(rendu)).toContain(TX.refus.clos);
  expect(champ(rendu).props.value).toBe('Dernier mot.');
});

test('stage plus confié, à la lecture ou à l’envoi : les messages quittent l’écran', async () => {
  envoi = async () => { throw refus(404); };
  const rendu = await ouvrir();
  await ecrire(rendu, 'Bon travail.');
  await envoyer(rendu);
  expect(texteEcrit(rendu)).toContain(TX.nonConfie);
  expect(texteEcrit(rendu)).not.toContain('voici mon plan');
  pages[1] = refus(404);
  expect(texteEcrit(await ouvrir())).toContain(TX.nonConfie);
});

test('plus de 20 messages : la dernière page d’abord, puis les précédents, dans l’ordre', async () => {
  pages = {
    1: { total: 21, messages: [message(1, 'Tout premier'), message(20, 'Vingtième')], lecture_seule: false },
    2: { total: 21, messages: [message(21, 'Tout dernier')], lecture_seule: false },
  };
  const rendu = await ouvrir();
  expect(lectures()).toEqual(['/conventions-stage/9/messages?page=1&limite=20', '/conventions-stage/9/messages?page=2&limite=20']);
  expect(texteEcrit(rendu)).toContain('Tout dernier');
  expect(texteEcrit(rendu)).not.toContain('Tout premier');
  await act(async () => bouton(rendu, TX.precedents).props.onPress());
  const lu = texteEcrit(rendu);
  expect(lu.indexOf('Tout premier')).toBeLessThan(lu.indexOf('Vingtième'));
  expect(lu.indexOf('Vingtième')).toBeLessThan(lu.indexOf('Tout dernier'));
  expect(bouton(rendu, TX.precedents)).toBeUndefined();
});
