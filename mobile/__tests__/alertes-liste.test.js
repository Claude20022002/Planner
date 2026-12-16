// Rôle : l'écran Alertes ne répète pas une annonce, et ne demande « tout lire » que s'il reste une alerte non lue.
import { alertesAMontrer, resteNonLue, textesAlertes } from '../src/alertes/liste';
import { ecranDeLien } from '../src/alertes/liens';

const report = { id_notification: 1, titre: 'Séance reportée', lien: '/emploi-du-temps?date=2026-12-15', lue: false };
const annonce = { id_notification: 2, titre: 'Nouvelle annonce', lien: '/annonces/7', lue: false };
const edt = { id_notification: 3, titre: 'Emploi du temps', lien: '/emploi-du-temps/mensuel?groupe=10&mois=2026-12', lue: true };

test("l'alerte d'une annonce n'est pas répétée sous la section des annonces", () => {
  expect(alertesAMontrer([report, annonce, edt]).map((a) => a.id_notification)).toEqual([1, 3]);
  expect(alertesAMontrer(null)).toEqual([]);
});

test('« tout lire » seulement s’il reste une alerte non lue', () => {
  expect(resteNonLue([report, edt])).toBe(true);
  expect(resteNonLue([edt])).toBe(false);
  expect(resteNonLue(undefined)).toBe(false);
});

test("toucher l'alerte d'un report ouvre la semaine de la séance", () => {
  expect(ecranDeLien(report.lien)).toBe('/semaine?date=2026-12-15');
  expect(ecranDeLien(edt.lien)).toBe('/semaine');
});

test('message hors connexion en français et en anglais', () => {
  expect(textesAlertes('fr').horsLigne).toMatch(/^Pas de connexion/);
  expect(textesAlertes('en-GB').horsLigne).toMatch(/^No connection/);
});
