// Rôle : régression du 1er janvier 2027 : une alerte de devoir, d'examen, de quiz en direct, de report ou de disponibilités ouvre son écran, selon le rôle, et cet écran existe.
import fs from 'fs';
import path from 'path';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { alerteOuvrable, ecranDeLien } from '../src/alertes/liens';
import { ecranDeNotification } from '../src/alertes/notification';
import { garderRole } from '../src/auth/roleGarde';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const CAS = [
  ['/jeux/devoirs-fichier/3', '/devoir/3?type=fichier', null],
  ['/mes-examens', '/etudes/examens', null],
  ['/quiz/code/AB12CD', '/scanner', null],
  ['/demandes-report?demande=4', null, '/service?partie=reports'],
  ['/demandes-report', null, '/service?partie=reports'],
  ['/disponibilites', null, '/service?partie=disponibilites'],
  ['/mes-affectations', null, '/semaine'],
  ['/mes-services', null, '/service?partie=services'],
  ['/mes-classes/31/42?perdu=7', null, '/classes/31-42'],
];

test.each(CAS)('%s : étudiant %s, enseignant %s', (lien, etudiant, enseignant) => {
  for (const [role, attendu] of [['etudiant', etudiant], ['enseignant', enseignant]]) {
    expect(ecranDeLien(lien, role)).toBe(attendu ?? '/alertes');
    expect(alerteOuvrable(lien, role)).toBe(Boolean(attendu));
  }
});

test('un lien abîmé n’ouvre rien ; les liens communs valent pour les deux rôles', () => {
  for (const lien of ['/jeux/devoirs-fichier/abc', '/jeux/devoirs-fichier/3/copies', '/quiz/code/', '/demandes-report?demande=x', '/mes-examens/1', '/service', '/mes-classes/31/42?perdu=', '/mes-classes/31/42?perdu=7&x=1']) {
    for (const role of ['etudiant', 'enseignant']) expect([lien, ecranDeLien(lien, role)]).toEqual([lien, '/alertes']);
  }
  for (const role of ['etudiant', 'enseignant']) expect(ecranDeLien('/annonces/7', role)).toBe('/annonce/7');
});

test('chaque écran ouvert existe dans l’application', () => {
  const APP = path.join(__dirname, '../src/app');
  const existe = (chemin) => {
    const nu = chemin.split('?')[0].replace(/\/\d+-\d+$/, '/[classe]').replace(/\/\d+$/, '/[id]');
    return ['', '/(onglets)'].some((groupe) => [`${groupe}${nu}.jsx`, `${groupe}${nu}/index.jsx`].some((f) => fs.existsSync(path.join(APP, f))));
  };
  for (const ecran of CAS.flatMap(([, a, b]) => [a, b]).filter(Boolean)) expect([ecran, existe(ecran)]).toEqual([ecran, true]);
});

describe('notification touchée application fermée', () => {
  const touchee = (lien) => ({ notification: { request: { content: { data: { lien } } } } });
  beforeEach(() => AsyncStorage.clear());

  test('le rôle gardé à la dernière connexion choisit l’écran', async () => {
    await garderRole({ role: 'enseignant' });
    expect(await ecranDeNotification(touchee('/demandes-report?demande=4'))).toBe('/service?partie=reports');
    expect(await ecranDeNotification(touchee('/mes-examens'))).toBe('/alertes');
    await garderRole({ role: 'etudiant' });
    expect(await ecranDeNotification(touchee('/mes-examens'))).toBe('/etudes/examens');
  });

  test('sans rôle gardé ni lien, la liste des alertes', async () => {
    expect(await ecranDeNotification(touchee(undefined))).toBe('/alertes');
    expect(await ecranDeNotification(touchee('/disponibilites'))).toBe('/alertes');
  });
});
