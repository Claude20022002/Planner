// Rôle : fichiers d'un événement (lot 13g) : liste nettoyée, 404 = aucun fichier, détail montré, route de l'aperçu, copie gardée, téléchargement entier et affiche lue depuis sa copie.
import { __disque } from 'expo-file-system';
import { planner } from '../src/api/client';
import {
  adresseFichier,
  chargerFichiersEvenement,
  copieFichierEvenement,
  detailFichier,
  lireFichiers,
  obtenirAffiche,
  routeApercu,
  telechargerFichierEvenement,
} from '../src/evenement/fichiers';

jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({ Authorization: 'Bearer jeton' }) }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.exemple.org/api' }));
jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-network', () => ({}));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-intent-launcher', () => ({}));
jest.mock('expo-file-system', () => {
  const disque = new Map();
  class Directory {
    constructor(parent, nom) { this.uri = `${parent}/${nom}`; }
    get exists() { return true; }
    create() {}
  }
  class File {
    constructor(dossier, nom) { this.uri = `${dossier.uri}/${nom}`; }
    get exists() { return disque.has(this.uri); }
    delete() { disque.delete(this.uri); }
    write(contenu) { disque.set(this.uri, contenu); }
    moveSync(destination) {
      disque.set(destination.uri, disque.get(this.uri));
      disque.delete(this.uri);
    }
  }
  return { File, Directory, Paths: { cache: 'cache' }, __disque: disque };
});

const AFFICHE = { rang: 0, nom: 'Affiche.png', type: 'image/png', taille: 24869 };
const PROGRAMME = { rang: 1, nom: 'Programme.pdf', type: 'application/pdf', taille: 878 };
const PLAN = { rang: 3, nom: 'Plan du campus.jpg', type: 'image/jpeg', taille: 2.5 * 1048576 };

beforeEach(() => {
  __disque.clear();
  planner.mockReset();
  global.fetch = jest.fn();
});

test('la liste garde l’affiche et les pièces valides, triées par rang ; le reste est écarté', () => {
  expect(lireFichiers({ affiche: null, pieces_jointes: [] })).toEqual({ affiche: null, pieces: [] });
  expect(lireFichiers({ affiche: AFFICHE, pieces_jointes: [PLAN, PROGRAMME] })).toEqual({ affiche: AFFICHE, pieces: [PROGRAMME, PLAN] });
  // Une affiche qui n'est pas une image, ou pas au rang 0, n'est pas montrée en tête
  expect(lireFichiers({ affiche: { ...PROGRAMME, rang: 0 } }).affiche).toBeNull();
  expect(lireFichiers({ affiche: { ...AFFICHE, rang: 2 } }).affiche).toBeNull();
  // Champs manquants ou rang hors de 1 à 5
  const abimees = [{ rang: 2, nom: '', type: 'application/pdf', taille: 10 }, { rang: 4, nom: 'x.pdf', taille: 0 }, { ...PROGRAMME, rang: 6 }, { ...PROGRAMME, rang: '1' }, null];
  expect(lireFichiers({ affiche: AFFICHE, pieces_jointes: abimees }).pieces).toEqual([]);
  expect(lireFichiers(null)).toEqual({ affiche: null, pieces: [] });
  expect(lireFichiers({ pieces_jointes: 'rien' })).toEqual({ affiche: null, pieces: [] });
});

test('un 404 veut dire « aucun fichier » ; une autre erreur remonte', async () => {
  planner.mockResolvedValueOnce({ affiche: AFFICHE, pieces_jointes: [PROGRAMME] });
  await expect(chargerFichiersEvenement('18')).resolves.toEqual({ affiche: AFFICHE, pieces: [PROGRAMME] });
  expect(planner).toHaveBeenCalledWith('/evenements/18/fichiers');

  planner.mockRejectedValueOnce(Object.assign(new Error('absent'), { statut: 404 }));
  await expect(chargerFichiersEvenement('18')).resolves.toEqual({ affiche: null, pieces: [] });

  const panne = Object.assign(new Error('panne'), { statut: 500 });
  planner.mockRejectedValueOnce(panne);
  await expect(chargerFichiersEvenement('18')).rejects.toBe(panne);
});

test('chaque pièce montre son type et son poids, et ouvre l’aperçu commun', () => {
  expect(detailFichier(PROGRAMME)).toBe('PDF, 1 Ko');
  expect(detailFichier(PLAN)).toBe('JPG, 2,5 Mo');
  expect(adresseFichier('18', 0)).toBe('https://planner.exemple.org/api/evenements/18/fichiers/0');
  expect(routeApercu(18, PROGRAMME)).toEqual({
    pathname: '/apercu',
    params: { source: 'evenement', id: '18', rang: '1', titre: 'Programme.pdf', nom: 'Programme.pdf', mime: 'application/pdf', taille: '878' },
  });
});

test('le fichier se télécharge entier, avec la session ; la copie gardée change avec la taille', async () => {
  global.fetch.mockResolvedValueOnce({ ok: true, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer });
  const copie = await telechargerFichierEvenement('18', '1', '878');
  expect(global.fetch).toHaveBeenCalledWith('https://planner.exemple.org/api/evenements/18/fichiers/1', { headers: { Authorization: 'Bearer jeton' } });
  expect(copie.uri).toBe('cache/apercu/evenement-18-1-878');
  // L'aperçu rouvre cette copie sans télécharger ; un fichier remplacé (autre taille) n'est pas pris pour elle
  expect(copieFichierEvenement('18', '1', '878').exists).toBe(true);
  expect(copieFichierEvenement('18', '1', '900').exists).toBe(false);
  expect(__disque.has('cache/apercu/evenement-18-1.part')).toBe(false);
});

test('une coupure ou un refus ne laisse ni morceau ni fausse copie', async () => {
  global.fetch.mockRejectedValueOnce(new Error('réseau'));
  await expect(telechargerFichierEvenement('18', '1', '878')).rejects.toThrow('coupe');
  global.fetch.mockResolvedValueOnce({ ok: false, status: 404 });
  await expect(telechargerFichierEvenement('18', '1', '878')).rejects.toThrow('statut');
  global.fetch.mockResolvedValueOnce({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) });
  await expect(telechargerFichierEvenement('18', '1', '878')).rejects.toThrow('vide');
  expect(__disque.size).toBe(0);
});

test('l’affiche se télécharge une fois avec la session, puis se relit depuis sa copie ; un échec ne laisse rien', async () => {
  global.fetch.mockResolvedValueOnce({ ok: true, arrayBuffer: async () => new Uint8Array([9, 9]).buffer });
  const premiere = await obtenirAffiche('18', AFFICHE);
  expect(premiere.uri).toBe('cache/apercu/evenement-18-0-24869');
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch.mock.calls[0][1]).toEqual({ headers: { Authorization: 'Bearer jeton' } });
  // Deuxième ouverture : la copie gardée sert, sans nouvelle demande
  expect((await obtenirAffiche('18', AFFICHE)).uri).toBe(premiere.uri);
  expect(global.fetch).toHaveBeenCalledTimes(1);
  // Affiche remplacée (autre taille), refusée par le serveur : rien n'est montré ni gardé
  global.fetch.mockResolvedValueOnce({ ok: false, status: 401 });
  await expect(obtenirAffiche('18', { ...AFFICHE, taille: 30000 })).rejects.toThrow('statut');
  expect(__disque.has('cache/apercu/evenement-18-0-30000')).toBe(false);
});
