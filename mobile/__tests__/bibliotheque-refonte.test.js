// Rôle : reprendre un document de la copie et garder la recherche dans la vue Bibliothèque.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';
import { luminance } from '../../shared/couleurs.js';
import { couleursCouverture } from '../src/bibliotheque/couleursCouverture';

const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur });
const fiche = { uid: 'fiche', titre: 'Fiche fictive', type: 'cours', fichier: { type_mime: 'application/pdf', taille: 2048 } };
const catalogue = { uid: 'annales', titre: 'Annales fictives', type: 'examen' };

jest.doMock('../src/documents/fichiers', () => ({ formatTaille: () => '2 Ko' }));
jest.doMock('../src/api/donnees', () => ({
  chargerFilieres: jest.fn(async () => []),
  listerLiensEcole: jest.fn(async () => ({ data: [] })),
  listerMesDepots: jest.fn(async () => ({ data: [] })),
  listerDocumentsBibliotheque: jest.fn(async () => ({ data: [catalogue] })),
}));
jest.doMock('../src/espaces/ouvrir', () => ({ ouvrirAdresse: jest.fn() }));

const Bibliotheque = require('../src/app/bibliotheque').default;
const { ecrireCache, viderCache } = require('../src/cache');
const { listerMesDepots } = require('../src/api/donnees');

beforeEach(async () => {
  await viderCache();
  jest.clearAllMocks();
});

test('Reprendre vient de la copie lue à l’entrée et le document ouvre le lecteur', async () => {
  await ecrireCache('bibliotheque-documents', { liste: [fiche], total: 1 });
  const rendu = await monter(Bibliotheque);
  expect(texteEcrit(rendu)).toMatch(/Reprendre.*Fiche fictive.*Annales fictives/);
  await act(async () => bouton(rendu, 'Fiche fictive, Support de cours, 2 Ko').props.onPress());
  expect(routeur.push).toHaveBeenCalledWith({
    pathname: '/apercu',
    params: { source: 'bibliotheque', id: 'fiche', titre: 'Fiche fictive', mime: 'application/pdf', taille: '2048' },
  });
  await act(async () => bouton(rendu, 'Mes dépôts').props.onPress());
  expect(listerMesDepots).toHaveBeenCalledWith(1);
  expect(texteEcrit(rendu)).toContain('Les documents que vous déposez apparaîtront ici, avec leur statut.');
  expect(texteEcrit(rendu)).not.toMatch(/Reprendre|Rechercher un document/);
});

test('Reprendre ne s’affiche pas avant qu’une copie existe', async () => {
  const rendu = await monter(Bibliotheque);
  expect(texteEcrit(rendu)).toContain(catalogue.titre);
  expect(texteEcrit(rendu)).not.toContain('Reprendre');
});

test('la couverture porte seule le titre et le bouton le lit en entier', async () => {
  const rendu = await monter(Bibliotheque);
  const carte = bouton(rendu, 'Annales fictives, Examen');
  const titres = carte.findAll((n) => n.type === 'Text' && n.props.children === catalogue.titre);
  expect(titres).toHaveLength(1);
  expect(titres[0].props.numberOfLines).toBe(3);
  expect(carte.findAll((n) => n.type === 'Text').map((n) => n.props.children)).toEqual([catalogue.titre, 'Examen']);
});

test.each(['#17395C', '#67469B', '#767676', '#000000', '#FFFFFF'])(
  'sept dégradés stables, avec au moins 4,5:1 sur le blanc, pour la base %s',
  (principale) => {
    const titres = Array.from({ length: 30 }, (_, i) => `Document fictif ${i}`);
    const palette = new Map();
    for (const titre of titres) {
      const tons = couleursCouverture(titre, principale);
      expect(couleursCouverture(titre, principale)).toEqual(tons);
      palette.set(tons.haut, tons.bas);
    }
    expect(palette.size).toBe(7);
    for (const [haut, bas] of palette) {
      for (const ton of [haut, bas]) expect(1.05 / (luminance(ton) + 0.05)).toBeGreaterThanOrEqual(4.5);
      expect(luminance(bas)).toBeLessThan(luminance(haut));
    }
  },
);
