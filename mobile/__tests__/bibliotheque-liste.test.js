// Rôle : la Bibliothèque lit Planner. Plus d'étagères de stage ni d'idées, plus d'adresse de l'ancien client.
import fs from 'fs';
import path from 'path';
import { RUBRIQUES_RESSOURCES } from '../src/navigation/rubriques';
import { aArchive, cheminDepots, cheminDocuments, listeEnCache, poidsConnu, telechargerAutorise } from '../src/bibliotheque/lire';

const lire = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'src', ...morceaux), 'utf8');

test('la recherche construit GET /bibliotheque/documents, pas une adresse à part', () => {
  expect(cheminDocuments({ q: 'arbres', type: 'cours', idFiliere: 3 })).toBe('/bibliotheque/documents?q=arbres&type=cours&id_filiere=3&page=1&limit=20');
  expect(cheminDocuments({ q: 'a' })).toBe('/bibliotheque/documents?page=1&limit=20');
  expect(cheminDocuments({ type: 'archive' })).not.toMatch(/type=/);
  expect(cheminDepots(2)).toBe('/bibliotheque/mes-depots?page=2&limit=20');
  expect(cheminDocuments({ q: 'cours' })).not.toMatch(/\/biblio\//);
});

test('les archives n’apparaissent que si un document a ce type', () => {
  expect(aArchive([{ type: 'cours' }, { type: 'article' }])).toBe(false);
  expect(aArchive([{ type: 'archive' }])).toBe(true);
  expect(aArchive([])).toBe(false);
});

test('sans poids connu, le téléchargement d’un document ne part pas', () => {
  expect(poidsConnu(undefined)).toBe(false);
  expect(poidsConnu('')).toBe(false);
  expect(poidsConnu(0)).toBe(false);
  expect(poidsConnu(180)).toBe(true);
  expect(telechargerAutorise('bibliotheque', '')).toBe(false);
  expect(telechargerAutorise('bibliotheque', 180)).toBe(true);
  expect(telechargerAutorise('support', '')).toBe(true);
});

test('une lecture en échec sans copie laisse une liste vide', () => {
  expect(listeEnCache(null)).toEqual([]);
  expect(listeEnCache({ donnees: { liste: [{ uid: 'a' }] } })).toEqual([{ uid: 'a' }]);
});

test('la Bibliothèque ne mène plus au stage ni aux idées, et Ressources n’ouvre plus les offres directement', () => {
  const ecran = lire('app', 'bibliotheque.jsx');
  const client = lire('api', 'client.js');
  expect(ecran).not.toMatch(/\/stage\/|\/idee'|mesCours|mesModules/);
  expect(ecran).toMatch(/source: 'bibliotheque'/);
  expect(ecran).toMatch(/lireCache/);
  expect(client).not.toMatch(/export const biblio|apiBiblio/);
  expect(RUBRIQUES_RESSOURCES.map((r) => r.chemin)).toEqual(['/stage', '/idees', '/bibliotheque']);
  expect(lire('app', 'stage', 'index.jsx')).toMatch(/\/stage\/offres[\s\S]*\/stage\/moi[\s\S]*\/stage\/partager[\s\S]*\/stage\/anciens/);
  expect(lire('compte', 'GroupeCarriere.jsx')).not.toMatch(/monStage|anciens/);
});
