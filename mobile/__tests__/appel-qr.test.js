// Rôle : le QR code de l'appel en grand (COU-22, avenant 1, lot 1) : proposé appel ouvert seulement, renouvelé à temps, retiré quand il ne vaut plus rien ou que l'appel se ferme, sans aucun nom. Données fictives.
import fs from 'fs';
import path from 'path';
import { AppState } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const mockDonnees = { chargerAppel: jest.fn(), chargerCodeAppel: jest.fn(), ouvrirAppel: jest.fn(), marquerEtudiant: jest.fn(), fermerAppel: jest.fn() };
jest.doMock('../src/api/donnees', () => mockDonnees);
jest.doMock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/direct/ecranAllume', () => ({ __esModule: true, default: jest.fn() }));
jest.doMock('../src/direct/DessinQr', () => ({ __esModule: true, default: 'DessinQr' }));
const { act, monter } = doublerEcrans(jest, { routeur: {}, parametres: { id: '12' } });

const liste = (ouvert = true, statut = 'absent') => ({
  seance: { id: 12, cours: 'Analyse fictive', date: '2026-12-17', heure_debut: '09:00', heure_fin: '10:30', salle: 'B12', groupe: 'Groupe A' },
  appel: { ouvert, ouvert_le: '2026-12-17T09:05:00', ferme_le: null },
  etudiants: [{ id_user: 1, nom: 'Nom', prenom: 'Ada', statut, present: statut !== 'absent' }],
});
const code = (n) => ({ url: `https://ecole.test/presence?c=${n}`, expire_dans_ms: 30000, presents: 0, attendus: 1 });
const avancer = (ms) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });
const qr = () => rendu.root.findAllByType('DessinQr').map((n) => n.props.texte);
const simple = () => texteEcrit(rendu).replace(/\u00a0/g, ' ');

let rendu;
let phases;
const ouvrirEcran = async (donnees = liste()) => {
  mockDonnees.chargerAppel.mockResolvedValue(donnees);
  rendu = await monter(require('../src/app/appel/[id]').default);
};
const montrer = () => act(async () => { bouton(rendu, 'Afficher le QR code').props.onPress(); });
const phase = (etat) => act(async () => { phases.forEach((suite) => suite(etat)); });

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  phases = new Set();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, suite) => { phases.add(suite); return { remove: () => phases.delete(suite) }; });
  let n = 0;
  mockDonnees.chargerCodeAppel.mockImplementation(async () => code(n += 1));
});
afterEach(async () => {
  await act(async () => { rendu.unmount(); });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('appel pas ouvert : ni bouton, ni code demandé', async () => {
  await ouvrirEcran(liste(false));
  expect(bouton(rendu, 'Afficher le QR code')).toBeUndefined();
  expect(mockDonnees.chargerCodeAppel).not.toHaveBeenCalled();
});

test('le code se montre, puis se renouvelle dès la fin du précédent ; fermé, il n’est plus demandé', async () => {
  await ouvrirEcran();
  await montrer();
  expect(mockDonnees.chargerCodeAppel).toHaveBeenCalledWith('12');
  expect(qr()).toEqual(['https://ecole.test/presence?c=1']);
  await avancer(29000);
  expect(qr()).toEqual(['https://ecole.test/presence?c=1']);
  await avancer(1500);
  expect(qr()).toEqual(['https://ecole.test/presence?c=2']);
  await act(async () => { rendu.root.findByType(require('../aides-test/feuille')).props.fermer(); });
  expect(qr()).toEqual([]);
  await avancer(60000);
  expect(mockDonnees.chargerCodeAppel).toHaveBeenCalledTimes(2);
});

test('le nombre de présents suit les scans pendant que le code est montré', async () => {
  await ouvrirEcran();
  await montrer();
  mockDonnees.chargerAppel.mockResolvedValue(liste(true, 'present'));
  await avancer(5000);
  expect(simple()).toContain('1 présent sur 1');
});

test('réseau coupé : le vieux code se retire, l’écran le dit, puis le code revient seul', async () => {
  await ouvrirEcran();
  await montrer();
  mockDonnees.chargerCodeAppel.mockRejectedValueOnce({ code: 'RESEAU', statut: 0 });
  await avancer(30500);
  expect(qr()).toEqual([]);
  expect(simple()).toContain('Le QR code ne se charge pas.');
  await avancer(5000);
  expect(qr()).toHaveLength(1);
});

test('en arrière-plan, aucun code ne se demande ; au retour, un code neuf', async () => {
  await ouvrirEcran();
  await montrer();
  await phase('background');
  // Le vieux code part tout de suite : au retour, il se verrait jusqu'à la réponse du serveur
  expect(qr()).toEqual([]);
  await avancer(120000);
  expect(mockDonnees.chargerCodeAppel).toHaveBeenCalledTimes(1);
  await phase('active');
  expect(qr()).toEqual(['https://ecole.test/presence?c=2']);
});

test('un code demandé avant l’arrière-plan et reçu après le retour ne s’affiche pas', async () => {
  await ouvrirEcran();
  let repondre;
  mockDonnees.chargerCodeAppel.mockImplementationOnce(() => new Promise((suite) => { repondre = suite; }));
  await montrer();
  await phase('background');
  await phase('active');
  const neuf = qr();
  expect(neuf).toHaveLength(1);
  await act(async () => { repondre({ url: 'https://ecole.test/presence?c=vieux', expire_dans_ms: 30000 }); });
  expect(qr()).toEqual(neuf);
});

test('appel fermé depuis le site : le QR code se retire', async () => {
  await ouvrirEcran();
  await montrer();
  mockDonnees.chargerAppel.mockResolvedValue(liste(false));
  await avancer(5000);
  expect(qr()).toEqual([]);
});

test('la taille tient sur un petit téléphone et sur une tablette', () => {
  const { tailleQr } = require('../src/appel/FeuilleQr');
  expect(tailleQr({ width: 320, height: 568 })).toBe(288);
  expect(tailleQr({ width: 568, height: 320 })).toBe(176);
  expect(tailleQr({ width: 1024, height: 1366 })).toBe(420);
});

test('ni le code ni un nom : rien ne s’écrit sur le téléphone, et la feuille ne reçoit pas la liste', () => {
  const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/appel', f), 'utf8');
  for (const f of ['FeuilleQr.jsx', 'useCodeAppel.js', 'useSuiviAppel.js']) expect(lire(f)).not.toMatch(/ecrireCache|AsyncStorage|console\./);
  expect(lire('FeuilleQr.jsx')).not.toMatch(/etudiant|prenom/);
});
