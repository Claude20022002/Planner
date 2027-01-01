// Rôle : la liste d'appel suit les scans (COU-22, avenant 1, lot 0) : relue appel ouvert et écran visible, jamais sinon ; une marque du prof n'est pas écrasée ; une coupure se dit ; le rythme tient sous la limite du serveur. Données fictives.
import { AppState } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const mockDonnees = { chargerAppel: jest.fn(), ouvrirAppel: jest.fn(), marquerEtudiant: jest.fn(), fermerAppel: jest.fn() };
jest.doMock('../src/api/donnees', () => mockDonnees);
const { act, monter } = doublerEcrans(jest, { routeur: {}, parametres: { id: '12' } });

const SEANCE = { id: 12, cours: 'Analyse fictive', date: '2026-12-17', heure_debut: '09:00', heure_fin: '10:30', salle: 'B12', groupe: 'Groupe A' };
const liste = (statutDeBob, ouvert = true) => ({
  seance: SEANCE,
  appel: { ouvert, ouvert_le: '2026-12-17T09:05:00', ferme_le: ouvert ? null : '2026-12-17T10:00:00' },
  etudiants: [['Ada', 'present'], ['Bob', statutDeBob]].map(([prenom, statut], i) => ({ id_user: i + 1, nom: 'Nom', prenom, statut, present: statut !== 'absent' })),
});
const avancer = (ms) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });
const toucher = (rendu, libelle) => act(async () => { bouton(rendu, libelle).props.onPress(); });
const lectures = () => mockDonnees.chargerAppel.mock.calls.length;
const bob = (rendu, etat) => parEtiquette(rendu, `Bob Nom, ${etat}`).length;

let changerPhase;
let rendu;
const ouvrirEcran = async (premiere) => {
  mockDonnees.chargerAppel.mockResolvedValue(premiere);
  rendu = await monter(require('../src/app/appel/[id]').default);
  mockDonnees.chargerAppel.mockClear();
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, suite) => { changerPhase = suite; return { remove: () => {} }; });
});
afterEach(async () => {
  await act(async () => { rendu.unmount(); });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('un étudiant scanne : il passe à « présent » en moins de 5 secondes, sans rien toucher', async () => {
  await ouvrirEcran(liste('absent'));
  expect(bob(rendu, 'Absent')).toBe(1);
  mockDonnees.chargerAppel.mockResolvedValue(liste('present'));
  await avancer(4999);
  expect(bob(rendu, 'Présent')).toBe(1);
  expect(texteEcrit(rendu).replace(/\u00a0/g, ' ')).toContain('2 présents sur 2');
});

test('appel pas ouvert : rien ne se relit ; fermé ailleurs : la relecture s’arrête', async () => {
  await ouvrirEcran(liste('absent', false));
  await avancer(60000);
  expect(lectures()).toBe(0);
  await act(async () => { rendu.unmount(); });

  await ouvrirEcran(liste('absent'));
  mockDonnees.chargerAppel.mockResolvedValue(liste('absent', false));
  await avancer(5000);
  expect(lectures()).toBe(1);
  await avancer(60000);
  expect(lectures()).toBe(1);
});

test('en arrière-plan, rien ne se lit ; au retour, la liste se relit aussitôt', async () => {
  await ouvrirEcran(liste('absent'));
  await act(async () => { changerPhase('background'); });
  await avancer(60000);
  expect(lectures()).toBe(0);
  await act(async () => { changerPhase('active'); });
  expect(lectures()).toBe(1);
});

test('une liste demandée avant une marque du prof ne remet pas l’ancien statut', async () => {
  await ouvrirEcran(liste('absent'));
  let repondre;
  mockDonnees.chargerAppel.mockImplementationOnce(() => new Promise((suite) => { repondre = suite; }));
  await avancer(4000);
  mockDonnees.marquerEtudiant.mockResolvedValue({});
  await toucher(rendu, 'Bob Nom, Absent');
  await toucher(rendu, 'Marquer Retard');
  await act(async () => { repondre(liste('absent')); });
  expect(bob(rendu, 'Retard')).toBe(1);
  // La lecture suivante, demandée après la marque, compte
  mockDonnees.chargerAppel.mockResolvedValue(liste('present'));
  await avancer(5000);
  expect(bob(rendu, 'Présent')).toBe(1);
});

test('une coupure garde la liste, se dit au deuxième échec et s’efface au retour', async () => {
  await ouvrirEcran(liste('absent'));
  mockDonnees.chargerAppel.mockRejectedValue({ code: 'RESEAU', statut: 0 });
  await avancer(4000);
  expect(parRole(rendu, 'alert')).toHaveLength(0);
  await avancer(15000);
  expect(texteEcrit(rendu)).toContain('La liste n’est plus à jour');
  expect(bob(rendu, 'Absent')).toBe(1);
  mockDonnees.chargerAppel.mockResolvedValue(liste('present'));
  await avancer(15000);
  expect(parRole(rendu, 'alert')).toHaveLength(0);
  expect(bob(rendu, 'Présent')).toBe(1);
});

test('avec la projection du site ouverte sur le même compte, un quart d’heure reste sous 500 demandes', async () => {
  await ouvrirEcran(liste('absent'));
  // Des étudiants arrivent pendant 5 minutes, puis plus personne
  for (let i = 0; i < 10; i += 1) {
    mockDonnees.chargerAppel.mockResolvedValue(liste(i % 2 ? 'absent' : 'present'));
    await avancer(30000);
  }
  await avancer(10 * 60000);
  const SITE = (15 * 60) / 3 + (15 * 60) / 30;
  expect(lectures()).toBeGreaterThan(75);
  expect(lectures() + SITE).toBeLessThan(500);
});
