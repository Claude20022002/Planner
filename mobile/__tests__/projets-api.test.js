// Rôle : appels des projets de filière (lot 13m) : adresse et pagination, 404 = rien, copie gardée relue hors réseau, fiche effacée sur 404, sondage de la tuile ; données fictives.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { planner } from '../src/api/client';
import { chargerProjet, chargerProjets, chargerProjetsDuCours, sonderProjets } from '../src/projets/api';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const erreur = (statut, code) => Object.assign(new Error('refus'), { statut, ...(code && { code }) });
const RESEAU = erreur(0, 'RESEAU');
const LISTE = { page: 1, limite: 20, total: 1, projets: [{ id_projet: 9, titre: 'Capteur', rattachement: { nom_projet_annuel: 'Robot' }, prochain_jalon: null }] };
const FICHE = { ...LISTE.projets[0], description: 'Un prototype.', encadrant_principal: null, jalons: [], pieces_jointes: [] };

beforeEach(async () => {
  planner.mockReset();
  await AsyncStorage.clear();
});

test('la première page se lit par 20 et se garde ; la suivante ne se garde pas', async () => {
  planner.mockResolvedValueOnce(LISTE);
  const premiere = await chargerProjets();
  expect(planner).toHaveBeenCalledWith('/projets-filiere?page=1&limite=20');
  expect(premiere).toMatchObject({ page: 1, suite: false, garde: null });
  expect(premiere.projets[0]).toMatchObject({ id: 9, titre: 'Capteur' });
  expect(JSON.parse(await AsyncStorage.getItem('planner.cache.projets')).donnees.projets).toHaveLength(1);

  planner.mockResolvedValueOnce({ page: 2, limite: 20, total: 21, projets: [] });
  await chargerProjets(2);
  expect(planner).toHaveBeenLastCalledWith('/projets-filiere?page=2&limite=20');
  expect(JSON.parse(await AsyncStorage.getItem('planner.cache.projets')).donnees.page).toBe(1);
});

describe('projets d\'un cours (MOB-24)', () => {
  const duCours = { id_projet: 7, titre: 'Projet du cours', rattachement: { id_cours: 2, nom_cours: 'Bases de données' }, prochain_jalon: null };
  const autreCours = { ...duCours, id_projet: 8, rattachement: { id_cours: 3, nom_cours: 'Réseaux' } };
  const reponse = { ...LISTE, projets: [duCours, autreCours, LISTE.projets[0]] };
  const ids = (projets) => projets.map((p) => p.id);

  test('le cours part au serveur ; un serveur plus ancien, qui rend tout, est filtré ici', async () => {
    planner.mockResolvedValueOnce(reponse);
    expect(ids(await chargerProjetsDuCours(2))).toEqual([7]);
    expect(planner).toHaveBeenCalledWith('/projets-filiere?page=1&limite=100&cours=2');
    expect(await AsyncStorage.getItem('planner.cache.projets')).toBeNull();
  });

  test('hors réseau, la liste entière gardée sert, puis l\'erreur remonte sans elle ; un 404 ne donne rien', async () => {
    planner.mockRejectedValueOnce(RESEAU);
    await expect(chargerProjetsDuCours(2)).rejects.toBe(RESEAU);
    planner.mockResolvedValueOnce(reponse);
    await chargerProjets();
    planner.mockRejectedValueOnce(RESEAU);
    expect(ids(await chargerProjetsDuCours(2))).toEqual([7]);
    planner.mockRejectedValueOnce(erreur(404));
    await expect(chargerProjetsDuCours(2)).resolves.toEqual([]);
  });
});

test('hors réseau, la liste gardée revient avec sa date ; sans copie, l’erreur remonte', async () => {
  planner.mockRejectedValueOnce(RESEAU);
  await expect(chargerProjets()).rejects.toBe(RESEAU);

  planner.mockResolvedValueOnce(LISTE);
  await chargerProjets();
  planner.mockRejectedValueOnce(RESEAU);
  const gardee = await chargerProjets();
  expect(gardee.projets[0].id).toBe(9);
  expect(typeof gardee.garde).toBe('string');
  // Une autre panne ne montre pas la copie : l'écran dit l'échec
  const panne = erreur(500);
  planner.mockRejectedValueOnce(panne);
  await expect(chargerProjets()).rejects.toBe(panne);
});

test('un 404 sur la liste donne la liste vide', async () => {
  planner.mockRejectedValueOnce(erreur(404));
  await expect(chargerProjets()).resolves.toEqual({ projets: [], page: 1, suite: false, garde: null });
});

test('la fiche se garde, se relit hors réseau, et s’efface sur un 404', async () => {
  planner.mockResolvedValueOnce(FICHE);
  const { projet } = await chargerProjet(9);
  expect(planner).toHaveBeenCalledWith('/projets-filiere/9');
  expect(projet).toMatchObject({ id: 9, description: 'Un prototype.' });

  planner.mockRejectedValueOnce(RESEAU);
  const hors = await chargerProjet(9);
  expect(hors.projet.id).toBe(9);
  expect(typeof hors.garde).toBe('string');

  planner.mockRejectedValueOnce(erreur(404));
  await expect(chargerProjet(9)).resolves.toEqual({ projet: null, garde: null });
  expect(await AsyncStorage.getItem('planner.cache.projet-9')).toBeNull();
});

test('la tuile se cache seulement sur un 404 sans code', async () => {
  planner.mockResolvedValueOnce(LISTE);
  await expect(sonderProjets()).resolves.toBe(true);
  expect(planner).toHaveBeenCalledWith('/projets-filiere?page=1&limite=1');
  planner.mockRejectedValueOnce(erreur(404));
  await expect(sonderProjets()).resolves.toBe(false);
  planner.mockRejectedValueOnce(erreur(404, 'INTROUVABLE'));
  await expect(sonderProjets()).resolves.toBe(true);
  planner.mockRejectedValueOnce(RESEAU);
  await expect(sonderProjets()).resolves.toBe(true);
});
