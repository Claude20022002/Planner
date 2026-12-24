// Rôle : copie du fil des alertes gardée sur le téléphone (lot 13q) : réduite et bornée, une par compte, illisible = rien, phrase « Hors connexion. Mis à jour … » avec le jour quand la copie n'est pas d'aujourd'hui, effacée par viderCache.
/* global beforeEach, expect, jest, test */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PREFIXE, lireCache, viderCache } from '../src/cache';
import { ALERTES_GARDEES, SIGNES_ANNONCE, cleFil, garderFil, lireFilGarde, phraseCopie } from '../src/alertes/garde';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(() => AsyncStorage.clear());

const alerte = (id, jours = 0) => ({
  id_notification: id, titre: 'Changement de salle', message: `Salle B${id}.`, lien: '/emploi-du-temps/etudiant', lue: false, type_notification: 'warning',
  date_envoi: new Date(Date.UTC(2026, 11, 14 - jours, 8)).toISOString(), id_user: 4, champ_inutile: 'x',
});
const annonce = (id, corps = 'Texte') => ({ id, titre: `Annonce ${id}`, corps, cible: 'Toute l’école', date: '2026-12-13T08:00:00.000Z', lu_le: null, piece_jointe: { nom: 'a.png' } });

test('la copie est écrite sous planner.cache.alertes-<compte>, réduite aux champs du fil', async () => {
  await garderFil(4, { alertes: [alerte(1)], annonces: { annonces: [annonce(7)] } });
  expect(cleFil(4)).toBe('alertes-4');
  expect(await AsyncStorage.getItem(PREFIXE + 'alertes-4')).not.toBeNull();
  const relue = await lireFilGarde(4);
  expect(relue.alertes).toHaveLength(1);
  expect(relue.alertes[0]).not.toHaveProperty('champ_inutile');
  expect(relue.alertes[0]).toMatchObject({ id_notification: 1, titre: 'Changement de salle', lue: false });
  expect(relue.annonces.annonces[0]).toEqual({ id: 7, titre: 'Annonce 7', corps: 'Texte', date: '2026-12-13T08:00:00.000Z', lu_le: null });
  expect(typeof relue.le).toBe('string');
});

test('au plus 100 alertes, les plus récentes, et les annonces coupées à 280 signes', async () => {
  const alertes = Array.from({ length: ALERTES_GARDEES + 20 }, (_, i) => alerte(i + 1, i));
  await garderFil(4, { alertes, annonces: { annonces: [annonce(7, 'x'.repeat(1000))] } });
  const relue = await lireFilGarde(4);
  expect(relue.alertes).toHaveLength(ALERTES_GARDEES);
  expect(relue.alertes[0].id_notification).toBe(1);
  expect(relue.alertes.at(-1).id_notification).toBe(ALERTES_GARDEES);
  expect(relue.annonces.annonces[0].corps).toHaveLength(SIGNES_ANNONCE);
});

test('une copie par compte', async () => {
  await garderFil(4, { alertes: [alerte(1)], annonces: { annonces: [] } });
  await garderFil(5, { alertes: [alerte(2)], annonces: { annonces: [] } });
  expect((await lireFilGarde(4)).alertes[0].id_notification).toBe(1);
  expect((await lireFilGarde(5)).alertes[0].id_notification).toBe(2);
});

test('annonces illisibles à l’écriture : celles d’avant sont gardées', async () => {
  await garderFil(4, { alertes: [alerte(1)], annonces: { annonces: [annonce(7)] } });
  await garderFil(4, { alertes: [alerte(1), alerte(2)], annonces: null });
  const relue = await lireFilGarde(4);
  expect(relue.alertes).toHaveLength(2);
  expect(relue.annonces.annonces.map((a) => a.id)).toEqual([7]);
});

test('rien de gardé ou copie illisible : null ; un échec de stockage ne lève pas', async () => {
  expect(await lireFilGarde(4)).toBeNull();
  await AsyncStorage.setItem(PREFIXE + 'alertes-4', '{pas du json');
  expect(await lireFilGarde(4)).toBeNull();
  await AsyncStorage.setItem(PREFIXE + 'alertes-4', JSON.stringify({ donnees: { alertes: 'non' }, le: '2026-12-14T08:00:00.000Z' }));
  expect(await lireFilGarde(4)).toBeNull();
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('plein'));
  await expect(garderFil(4, { alertes: [alerte(1)], annonces: { annonces: [] } })).resolves.toBeUndefined();
});

test('régression : la copie part avec viderCache (déconnexion, changement d’école)', async () => {
  await garderFil(4, { alertes: [alerte(1)], annonces: { annonces: [] } });
  expect(await lireCache('alertes-4')).not.toBeNull();
  await viderCache();
  expect(await lireFilGarde(4)).toBeNull();
});

test('la phrase dit l’heure ; la copie de la veille dit « hier », une plus ancienne dit le jour', () => {
  const maintenant = new Date(2026, 11, 14, 9, 0);
  const le = (j, h, m) => new Date(2026, 11, j, h, m).toISOString();
  expect(phraseCopie(le(14, 8, 40), maintenant, 'fr')).toBe('Hors connexion. Mis à jour à 8 h 40.');
  // Régression (coordinateur) : une heure seule tromperait l'élève sur une copie de la veille
  expect(phraseCopie(le(13, 18, 40), maintenant, 'fr')).toBe('Hors connexion. Mis à jour hier à 18 h 40.');
  expect(phraseCopie(le(12, 9, 5), maintenant, 'fr')).toBe('Hors connexion. Mis à jour le 12 décembre à 9 h 05.');
  expect(phraseCopie(le(13, 18, 40), maintenant, 'en')).toMatch(/^Offline\. Updated yesterday at /);
  expect(phraseCopie(le(12, 9, 5), maintenant, 'en')).toMatch(/^Offline\. Updated on 12 December at /);
});
