// Rôle : le bloc des liens de l'école a son nom en français et en anglais.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const i18n = require('../src/i18n').default;

test('français et anglais nomment les liens de l’école, et le message quand la Bibliothèque est fermée', () => {
  expect(i18n.t('app.bibliotheque.liensEcole', { lng: 'fr' })).toMatch(/^Liens de l/);
  expect(i18n.t('app.bibliotheque.liensEcole', { lng: 'en' })).toBe('School links');
  expect(i18n.t('app.bibliotheque.liensEcole', { lng: 'en' })).not.toBe(i18n.t('app.bibliotheque.liensEcole', { lng: 'fr' }));
  expect(i18n.t('app.bibliotheque.indisponible', { lng: 'fr' })).toBeTruthy();
  expect(i18n.t('app.bibliotheque.indisponible', { lng: 'en' })).not.toBe(i18n.t('app.bibliotheque.indisponible', { lng: 'fr' }));
});
