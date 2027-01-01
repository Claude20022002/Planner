// Rôle : rangement des supports par jour de dépôt (COU-21, avenant 1), adresse d'un lien et couleurs du dossier.
import { couleurs as charte } from '../../shared/charte/index.js';
import { contraste } from '../../shared/couleurs.js';
import { configurerHorloge, oublierHorloge } from '../../shared/dates.js';
import { adresseComplete } from '../src/enseignant/supports/adresse';
import { couleursDossier } from '../src/enseignant/supports/couleursDossier';
import { rangerParDate, titreDuJour } from '../src/enseignant/supports/parDate';
import { sceneDe } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const s = (id, createdAt) => ({ id_support: id, titre: `S${id}`, createdAt });
const ids = (espace) => rangerParDate(espace).map(({ jour, supports }) => [jour, supports.map((x) => x.id_support)]);

beforeEach(() => {
  configurerHorloge({ fuseau: 'Africa/Casablanca', decalages: [{ depuis: '2026-01-01T00:00:00Z', minutes: 60 }] });
  jest.useFakeTimers().setSystemTime(new Date('2027-01-01T12:00:00Z'));
});
afterEach(() => { jest.useRealTimers(); oublierHorloge(); });

test('les sections se mêlent, le plus récent en haut, au jour de l’école même près de minuit', () => {
  const espace = { sections: [
    { titre: 'Cours', supports: [s(1, '2026-12-18T09:00:00Z'), s(2, '2026-12-31T23:30:00Z')] },
    { titre: 'TD', supports: [s(3, '2026-12-31T22:30:00Z'), s(4, '2026-12-31T23:30:00Z'), s(5, null)] },
  ] };
  expect(ids(espace)).toEqual([['2027-01-01', [4, 2]], ['2026-12-31', [3]], ['2026-12-18', [1]], [null, [5]]]);
  expect(rangerParDate(espace)[0].supports.map((x) => x.section)).toEqual(['TD', 'Cours']);
  expect(rangerParDate(null)).toEqual([]);
});

test('le titre d’un jour : aujourd’hui, hier, puis la date, avec l’année quand elle change', () => {
  const contexte = { t: (cle) => cle.split('.').pop(), langue: 'fr' };
  const titre = (jour) => titreDuJour(jour, contexte);
  expect([titre('2027-01-01'), titre('2026-12-31'), titre(null)]).toEqual(['aujourdhui', 'hier', 'sansDate']);
  expect(titre('2026-12-18')).toBe('Vendredi 18 décembre 2026');
  jest.setSystemTime(new Date('2026-12-30T12:00:00Z'));
  expect(titre('2026-12-18')).toBe('Vendredi 18 décembre');
});

test('une adresse sans https le reçoit ; ce qui n’en est pas une est refusé avant l’envoi', () => {
  expect(adresseComplete(' exemple.org/cours ')).toBe('https://exemple.org/cours');
  expect(adresseComplete('http://exemple.org:8080?a=1')).toBe('http://exemple.org:8080?a=1');
  expect(adresseComplete('exemple.org:8080/a')).toBe('https://exemple.org:8080/a');
  for (const faux of ['', 'bonjour', 'deux mots.fr', 'javascript:alert(1)', 'ftp://exemple.org', 'mailto:a@exemple.org', 'https://', `exemple.org/${'a'.repeat(2048)}`]) expect(adresseComplete(faux)).toBeNull();
});

test('le dossier porte son texte à 4,5:1, en clair, en sombre et avec la couleur d’une école', () => {
  for (const principale of [undefined, '#7A1F2B', '#0B5D3B', '#000000', '#1A2A6C', '#767676']) {
    for (const sombre of [false, true]) {
      const c = couleursDossier({ scene: sceneDe(principale), sombre });
      expect(contraste(c.surDossier, c.dossier)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(c.texte, c.fond)).toBeGreaterThanOrEqual(4.5);
    }
  }
  expect(couleursDossier({ scene: sceneDe(), sombre: false }).dossier).toBe(charte['bleu-clair']);
});
