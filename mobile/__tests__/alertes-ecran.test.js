// Rôle : écran Alertes en un seul fil (lot 13o) : rien n'est marqué lu à l'ouverture ; une alerte touchée passe à lue tout de suite, garde sa place, se remet non lue si la demande échoue ; une annonce touchée ouvre son écran sans rien envoyer ; « Tout marquer comme lu » ; « Toutes les annonces » ; hors réseau ; TalkBack dit « Non lue » ; ligne lisible à 200 %.
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.mock('react-native-svg/css', () => {
  const { View } = require('react-native');
  return { LocalSvg: ({ asset }) => <View testID="logo-module" asset={asset} /> };
});
const { act, monter } = doublerEcrans(jest, { routeur });

// Le stockage et la copie se chargent après les doublures de doublerEcrans
const stockage = () => { const m = require('@react-native-async-storage/async-storage'); return m.default ?? m; };
const copie = () => require('../src/alertes/garde');

// Seule Date est simulée : les minuteries restent réelles, pour le montage des écrans
const MINUTERIES_REELLES = ['nextTick', 'performance', 'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'hrtime', 'setImmediate', 'clearImmediate', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'];
const MIDI = new Date(2026, 11, 18, 14, 30, 0);
const reglerHorloge = (instant) => jest.useFakeTimers({ now: instant, doNotFake: MINUTERIES_REELLES });
reglerHorloge(MIDI);
const MAINTENANT = new Date();
const il = (heures) => new Date(MAINTENANT.getTime() - heures * 3600 * 1000).toISOString();
const alerte = (id, extra = {}) => ({ id_notification: id, titre: 'Changement de salle', message: `Salle B${id}.`, type_notification: 'warning', lue: false, lien: '/emploi-du-temps/etudiant', date_envoi: il(1), ...extra });
const annonce = (id, extra = {}) => ({ id, titre: `Annonce fictive ${id}`, corps: 'Texte', cible: 'Toute l’école', date: il(2), lu_le: null, ...extra });

const mockDonnees = {
  ANNONCES_MAX: 200,
  chargerAlertes: jest.fn(),
  chargerAnnonces: jest.fn(),
  marquerAlerteLue: jest.fn(async () => {}),
  marquerAlertesLues: jest.fn(async () => {}),
};
jest.doMock('../src/api/donnees', () => mockDonnees);
// Le même objet à chaque rendu, comme le contexte : un objet neuf relancerait le chargement sans fin
const mockUtilisateur = { id_user: 4 };
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ utilisateur: mockUtilisateur }) }));

const reseau = Object.assign(new Error('réseau'), { statut: 0, code: 'RESEAU' });
const charger = ({ alertes = [], annonces = [] } = {}) => {
  mockDonnees.chargerAlertes.mockResolvedValue(alertes);
  mockDonnees.chargerAnnonces.mockResolvedValue({ annonces, non_lues: annonces.filter((a) => !a.lu_le).length });
};
const ecran = () => require('../src/app/alertes').default;
const toucher = (rendu, motif) => act(async () => {
  const cible = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && motif.test(n.props.accessibilityLabel ?? ''))[0];
  await cible.props.onPress();
});

beforeEach(async () => {
  reglerHorloge(MIDI);
  await stockage().clear();
  jest.clearAllMocks();
  routeur.push.mockClear();
  mockDonnees.marquerAlerteLue.mockImplementation(async () => {});
  charger();
});

afterAll(() => {
  jest.useRealTimers();
});

test('à l’ouverture rien n’est marqué lu ; les non lues sont dans Nouvelles, le reste par jour', async () => {
  charger({ alertes: [alerte(1), alerte(2, { lue: true })], annonces: [annonce(7, { lu_le: il(1) })] });
  const rendu = await monter(ecran());
  expect(mockDonnees.marquerAlerteLue).not.toHaveBeenCalled();
  expect(mockDonnees.marquerAlertesLues).not.toHaveBeenCalled();
  const texte = texteEcrit(rendu);
  expect(texte.indexOf('Nouvelles')).toBeLessThan(texte.indexOf('Aujourd’hui'));
  expect(texte).toContain('Annonce fictive 7');
  // Le fil a lu 30 annonces au plus
  expect(mockDonnees.chargerAnnonces).toHaveBeenCalledWith(30);
});

test('à 0 h 30, un élément lu d’il y a une heure est rangé sous Hier', async () => {
  reglerHorloge(new Date(2026, 11, 18, 0, 30, 0));
  const ilYaUneHeure = new Date(Date.now() - 3600 * 1000).toISOString();
  charger({ alertes: [alerte(2, { lue: true, titre: 'Séance relue', date_envoi: ilYaUneHeure })] });
  const texte = texteEcrit(await monter(ecran()));
  expect(texte).toContain('Hier');
  expect(texte).not.toContain('Aujourd’hui');
  expect(texte.indexOf('Hier')).toBeLessThan(texte.indexOf('Séance relue'));
});

test('une ligne non lue est lue par TalkBack « Non lue », une ligne lue non', async () => {
  charger({ alertes: [alerte(1), alerte(2, { lue: true, titre: 'Séance annulée' })] });
  const rendu = await monter(ecran());
  expect(parEtiquette(rendu, /^Non lue\. Changement de salle\. Salle B1\./)).toHaveLength(1);
  expect(parEtiquette(rendu, /^Séance annulée\. Salle B2\./)).toHaveLength(1);
});

test('toucher une alerte : lue tout de suite, route /notifications/:id/lire, même place, puis l’écran', async () => {
  charger({ alertes: [alerte(1), alerte(2)] });
  const rendu = await monter(ecran());
  await toucher(rendu, /Salle B1\./);
  expect(mockDonnees.marquerAlerteLue).toHaveBeenCalledWith(1);
  expect(routeur.push).toHaveBeenLastCalledWith('/semaine');
  // Plus « Non lue » devant, mais toujours sous Nouvelles : la liste ne saute pas sous le doigt
  expect(parEtiquette(rendu, /^Changement de salle\. Salle B1\./)).toHaveLength(1);
  expect(texteEcrit(rendu)).not.toContain('Aujourd’hui');
  // Un second toucher ne renvoie rien
  await toucher(rendu, /Salle B1\./);
  expect(mockDonnees.marquerAlerteLue).toHaveBeenCalledTimes(1);
});

test('si la demande échoue, la ligne redevient non lue, sans message', async () => {
  mockDonnees.marquerAlerteLue.mockRejectedValueOnce(new Error('404'));
  charger({ alertes: [alerte(1)] });
  const rendu = await monter(ecran());
  await toucher(rendu, /Salle B1\./);
  await act(async () => {});
  expect(parEtiquette(rendu, /^Non lue\. Changement de salle\. Salle B1\./)).toHaveLength(1);
  expect(texteEcrit(rendu)).not.toContain('Réessayez');
});

test('toucher une annonce ouvre son écran sans rien envoyer : il la marque, et l’alerte liée avec', async () => {
  charger({ annonces: [annonce(7)] });
  const rendu = await monter(ecran());
  await toucher(rendu, /^Non lue\. Annonce fictive 7/);
  expect(routeur.push).toHaveBeenLastCalledWith('/annonce/7');
  expect(mockDonnees.marquerAlerteLue).not.toHaveBeenCalled();
  expect(mockDonnees.marquerAlertesLues).not.toHaveBeenCalled();
});

test('une annonce et son alerte ne font qu’une ligne', async () => {
  charger({ alertes: [alerte(3, { titre: 'Annonce : Forum', lien: '/annonces/7' })], annonces: [annonce(7, { titre: 'Forum' })] });
  const rendu = await monter(ecran());
  expect(parEtiquette(rendu, /Forum/)).toHaveLength(1);
});

test('« Tout marquer comme lu » : seulement s’il reste une alerte non lue ; il marque les alertes', async () => {
  charger({ alertes: [alerte(1), alerte(2)] });
  const rendu = await monter(ecran());
  await act(async () => bouton(rendu, 'Tout marquer comme lu').props.onPress());
  expect(mockDonnees.marquerAlertesLues).toHaveBeenCalledWith(4);
  expect(texteEcrit(rendu)).not.toContain('Tout marquer comme lu');

  charger({ alertes: [alerte(1, { lue: true })] });
  expect(texteEcrit(await monter(ecran()))).not.toContain('Tout marquer comme lu');
});

test('« Toutes les annonces » n’apparaît que quand le fil a lu autant d’annonces qu’il en demande', async () => {
  charger({ annonces: Array.from({ length: 29 }, (_, i) => annonce(i + 1)) });
  expect(texteEcrit(await monter(ecran()))).not.toContain('Toutes les annonces');
  charger({ annonces: Array.from({ length: 30 }, (_, i) => annonce(i + 1)) });
  const rendu = await monter(ecran());
  await toucher(rendu, /^Toutes les annonces$/);
  expect(routeur.push).toHaveBeenLastCalledWith('/annonces');
});

test('hors réseau, l’écran le dit ; vide, il le dit aussi', async () => {
  mockDonnees.chargerAlertes.mockRejectedValue(reseau);
  expect(texteEcrit(await monter(ecran()))).toContain('Pas de connexion');
  charger();
  expect(texteEcrit(await monter(ecran()))).toContain('Aucune');
});

const serveurEnPanne = Object.assign(new Error('serveur'), { statut: 500, code: 'SERVEUR' });
const garder = (alertes, annonces = []) => copie().garderFil(4, { alertes, annonces: { annonces } });

test('un chargement réussi garde le fil sur le téléphone', async () => {
  charger({ alertes: [alerte(1)], annonces: [annonce(7)] });
  await monter(ecran());
  await act(async () => {});
  const gardee = await copie().lireFilGarde(4);
  expect(gardee.alertes.map((a) => a.id_notification)).toEqual([1]);
  expect(gardee.annonces.annonces.map((a) => a.id)).toEqual([7]);
});

test('hors réseau avec une copie : le fil, la ligne de l’heure et « Réessayer » ; rien ne part au toucher', async () => {
  await garder([alerte(1), alerte(2, { lue: true, titre: 'Séance annulée' })], [annonce(7)]);
  mockDonnees.chargerAlertes.mockRejectedValue(reseau);
  const rendu = await monter(ecran());
  const texte = texteEcrit(rendu);
  expect(texte).toMatch(/Hors connexion\. Mis à jour à /);
  expect(texte).toContain('Salle B1.');
  expect(texte).toContain('Annonce fictive 7');
  expect(texte).not.toContain('Tout marquer comme lu');
  expect(texte).toContain('Réessayer');
  await toucher(rendu, /Salle B1\./);
  expect(routeur.push).toHaveBeenLastCalledWith('/semaine');
  expect(mockDonnees.marquerAlerteLue).not.toHaveBeenCalled();
  // Toujours « Non lue » : on ne la montre pas lue puisqu'elle ne l'est pas
  expect(parEtiquette(rendu, /^Non lue\. Changement de salle\. Salle B1\./)).toHaveLength(1);
});

test('« Réessayer » relit le fil ; le réseau revenu, la ligne de copie disparaît', async () => {
  await garder([alerte(1)]);
  mockDonnees.chargerAlertes.mockRejectedValueOnce(reseau);
  const rendu = await monter(ecran());
  charger({ alertes: [alerte(1)] });
  await act(async () => bouton(rendu, 'Réessayer').props.onPress());
  expect(texteEcrit(rendu)).not.toContain('Hors connexion');
  expect(texteEcrit(rendu)).toContain('Tout marquer comme lu');
});

test('une copie de la veille dit « hier » dans sa ligne', async () => {
  await garder([alerte(1)]);
  const hier = new Date(Date.now() - 26 * 3600 * 1000);
  const cle = 'planner.cache.alertes-4';
  const brut = JSON.parse(await stockage().getItem(cle));
  await stockage().setItem(cle, JSON.stringify({ ...brut, le: hier.toISOString() }));
  mockDonnees.chargerAlertes.mockRejectedValue(reseau);
  expect(texteEcrit(await monter(ecran()))).toMatch(/Hors connexion\. Mis à jour (hier|le \d+ \p{L}+) à /u);
});

test('une erreur du serveur n’est pas cachée par la copie', async () => {
  await garder([alerte(1)]);
  mockDonnees.chargerAlertes.mockRejectedValue(serveurEnPanne);
  const texte = texteEcrit(await monter(ecran()));
  expect(texte).toContain('Les notifications n’ont pas pu s’afficher');
  expect(texte).not.toContain('Salle B1.');
});

test('chaque ligne a son logo de module, ou une cloche', async () => {
  charger({ alertes: [alerte(1), alerte(2, { lien: '/gestion/imprevus', titre: 'Absence d’enseignant' })] });
  const rendu = await monter(ecran());
  expect(rendu.root.findAll((n) => n.props.testID === 'logo-module' && typeof n.type === 'string')).toHaveLength(1);
});
