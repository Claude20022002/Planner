// Rôle : la carte et la fiche d'une offre montrent Postuler, jamais un montant ni le signet Garder (MOB-21, lot A2).
import fs from 'fs';
import path from 'path';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.mock('../src/ui/BadgeEcole', () => () => null);

const mockOffre = {
  id: 1,
  titre: 'Stage Data Analyst',
  entreprise: 'Atlas Analytics',
  ville: 'Casablanca',
  description: 'Analyser les données de production de l’atelier.',
  filiere: 'IIIA',
  niveau: '3A',
  debut: '2026-09-01',
  fin: '2026-12-31',
  gratification: '1500.00',
  devise: 'MAD',
  lien_candidature: 'https://exemple.ma/stage',
  contact_email: 'stage@exemple.ma',
};

const mockDonnees = {
  chargerOffreStage: jest.fn(async () => mockOffre),
  chargerAvisStage: jest.fn(async () => []),
};
jest.mock('../src/api/donnees', () => mockDonnees);
jest.mock('../src/api/client', () => ({
  ErreurApi: class ErreurApi extends Error {},
  planner: jest.fn(async () => ({ data: [mockOffre] })),
}));

const parametres = { id: '1' };
const routeur = {};
const { act, monter } = doublerEcrans(jest, { parametres, routeur });

const lire = (...parties) => fs.readFileSync(path.join(__dirname, '..', 'src', ...parties), 'utf8');
const sansMontant = (texte) => {
  expect(texte).not.toMatch(/1[\s\u202F]?500/);
  expect(texte).not.toMatch(/MAD/);
  expect(texte).not.toMatch(/Gratification/i);
  expect(texte).not.toMatch(/\/ mois/);
};

test('la carte montre Postuler et aucun montant, sans le signet Garder', async () => {
  const CarteOffre = require('../src/stage/CarteOffre').default;
  const rendu = await monter(CarteOffre, {
    offre: mockOffre,
    quand: '2026-12-10',
    onOuvrir: jest.fn(),
    onPostuler: jest.fn(),
  });
  const texte = texteEcrit(rendu);
  expect(texte).toContain('Postuler');
  expect(texte).not.toContain('Garder');
  expect(texte).not.toContain('Gardée');
  sansMontant(texte);
  expect(bouton(rendu, 'Postuler')).toBeTruthy();
});

test('la fiche montre Postuler et aucun montant', async () => {
  const rendu = await monter(require('../src/app/stage/offres/[id]').default);
  const texte = texteEcrit(rendu);
  expect(texte).toContain('Stage Data Analyst');
  expect(texte).toContain('Postuler');
  expect(texte).not.toContain('Garder');
  sansMontant(texte);
});

test('sans lien ni courriel, la fiche dit de s’adresser au service des stages', async () => {
  mockDonnees.chargerOffreStage.mockResolvedValueOnce({
    ...mockOffre,
    lien_candidature: null,
    contact_email: null,
  });
  const rendu = await monter(require('../src/app/stage/offres/[id]').default);
  const texte = texteEcrit(rendu);
  expect(texte).not.toContain('Postuler');
  expect(texte).toContain('service des stages');
});

test('un lien http n’ouvre pas le navigateur : le courriel prend le relais', async () => {
  const { Linking } = require('react-native');
  const ouvrir = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  mockDonnees.chargerOffreStage.mockResolvedValueOnce({
    ...mockOffre,
    lien_candidature: 'http://exemple.ma/stage',
  });
  const rendu = await monter(require('../src/app/stage/offres/[id]').default);
  await act(async () => { await bouton(rendu, 'Postuler').props.onPress(); });
  expect(ouvrir).toHaveBeenCalledWith(
    `mailto:stage@exemple.ma?subject=${encodeURIComponent('Candidature : Stage Data Analyst, Atlas Analytics')}`,
  );
  expect(ouvrir).not.toHaveBeenCalledWith('http://exemple.ma/stage');
  ouvrir.mockRestore();
});

test('les filtres n’offrent plus la gratification ni les offres gardées', () => {
  const source = lire('stage', 'PanneauFiltres.jsx');
  expect(source).not.toMatch(/gratification/i);
  expect(source).not.toMatch(/gardees/);
  expect(lire('stage', 'offres.js')).not.toMatch(/FILTRES_GRATIFICATION/);
  expect(fs.existsSync(path.join(__dirname, '..', 'src', 'stage', 'offresGardees.js'))).toBe(false);
});
