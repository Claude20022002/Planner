// Rôle : une heure, une date et une période s'écrivent d'une seule façon (audit MOB-15, § 11.1 ; réponse 4 du chef).
import fs from 'fs';
import path from 'path';
import { deA, douzeHeures, duAu, heure, jour, jourEtHeure } from '../src/quand';

const simple = (texte) => texte.replace(/\u00a0/g, ' ');

/** Le réglage du téléphone, tel que le rend Intl */
const telephone = (hour12) => jest.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => ({ resolvedOptions: () => ({ hour12 }) }));
afterEach(() => jest.restoreAllMocks());

test('en français, « 8 h » et « 8 h 30 », sans coupure de ligne, quel que soit le réglage', () => {
  expect(heure('08:30:00', 'fr')).toBe('8\u00a0h\u00a030');
  expect(simple(heure('08:00', 'fr'))).toBe('8 h');
  expect(simple(heure('14:05', 'fr'))).toBe('14 h 05');
  expect(simple(heure('00:00', 'fr'))).toBe('0 h');
  expect(simple(heure(new Date(2026, 11, 3, 9, 15), 'fr'))).toBe('9 h 15');
  telephone(true);
  expect(simple(heure('20:00', 'fr'))).toBe('20 h');
});

test('en anglais, le réglage du téléphone', () => {
  telephone(true);
  expect(douzeHeures('en')).toBe(true);
  expect(['08:00', '08:30', '12:00', '00:15', '20:00'].map((h) => simple(heure(h, 'en')))).toEqual(['8 AM', '8:30 AM', '12 PM', '12:15 AM', '8 PM']);
  jest.restoreAllMocks();
  telephone(false);
  expect(['08:00', '20:30'].map((h) => heure(h, 'en'))).toEqual(['08:00', '20:30']);
});

test('une heure absente ou illisible ne s’écrit pas', () => {
  for (const valeur of [null, undefined, '', 'bientôt']) expect(heure(valeur, 'fr')).toBe('');
  expect(jour('bientôt', 'fr')).toBe('');
});

test('une période se lit avec des mots, jamais avec un tiret', () => {
  expect(simple(deA('08:30', '10:00', 'fr'))).toBe('de 8 h 30 à 10 h');
  expect(simple(deA('08:30', '10:00', 'fr', { majuscule: true }))).toBe('De 8 h 30 à 10 h');
  expect(simple(deA('08:30', null, 'fr'))).toBe('8 h 30');
  telephone(false);
  expect(deA('08:30', '10:00', 'en')).toBe('from 08:30 to 10:00');
});

test('les dates : « du … au … », « 1er », et un seul jour reste seul', () => {
  expect(duAu('2026-12-21', '2027-01-03', 'fr')).toBe('du 21 déc. au 3 janv.');
  expect(duAu('2026-12-01', '2026-12-01', 'fr', { majuscule: true })).toBe('1er déc.');
  expect(duAu('2026-12-21', null, 'fr')).toBe('21 déc.');
  expect(jour('2026-12-01', 'fr', { weekday: 'long', day: 'numeric', month: 'long' })).toBe('mardi 1er décembre');
  expect(jour('2026-12-11', 'fr')).toBe('11 déc.');
  expect(simple(jourEtHeure(new Date(2026, 11, 3, 8, 30), 'fr'))).toBe('3 déc., 8 h 30');
  expect(duAu('2026-12-21', '2027-01-03', 'en')).toBe('from 21 Dec to 3 Jan');
});

test('aucun écran ne refait une heure ou une période à la main', () => {
  const SRC = path.join(__dirname, '..', 'src');
  const fautes = fs.readdirSync(SRC, { recursive: true }).map(String)
    .filter((f) => /\.jsx?$/.test(f) && f !== 'quand.js' && !f.startsWith('justificatifs'))
    .filter((f) => /hour: '|toLocaleTimeString|\} ?– ?\$|\}h`/.test(fs.readFileSync(path.join(SRC, f), 'utf8')));
  expect(fautes).toEqual([]);
});
