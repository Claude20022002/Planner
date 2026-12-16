// Rôle : reprendre un document de la copie et garder la recherche dans la vue Bibliothèque.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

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
