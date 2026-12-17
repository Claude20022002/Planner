// Rôle : ouverture de la feuille Applications (avenant 5, § 3.1) : l'onglet la demande, un retour sans pile ramène à Aujourd'hui, feuille ouverte (réponse 3 du chef).
import fs from 'fs';
import path from 'path';
import {
  applicationsOuvertes, fermerApplications, ouvrirApplications, revenirVersApplications, suivreApplications,
} from '../src/navigation/applications';

const app = path.join(__dirname, '..', 'src', 'app');

afterEach(() => fermerApplications());

test('ouvrir puis fermer prévient ceux qui suivent la feuille, et plus après l\'arrêt', () => {
  const vus = [];
  const arreter = suivreApplications((ouverte) => vus.push(ouverte));
  ouvrirApplications();
  expect(applicationsOuvertes()).toBe(true);
  fermerApplications();
  arreter();
  ouvrirApplications();
  expect(vus).toEqual([true, false]);
});

test('une demande faite avant que la barre soit montée reste notée', () => {
  ouvrirApplications();
  expect(applicationsOuvertes()).toBe(true);
});

test('retour avec une page derrière : on y revient, la feuille reste fermée', () => {
  const router = { canGoBack: () => true, back: jest.fn(), replace: jest.fn() };
  revenirVersApplications(router);
  expect(router.back).toHaveBeenCalledTimes(1);
  expect(router.replace).not.toHaveBeenCalled();
  expect(applicationsOuvertes()).toBe(false);
});

test('retour sans pile (lien de notification) : Aujourd\'hui, feuille ouverte', () => {
  const router = { canGoBack: () => false, back: jest.fn(), replace: jest.fn() };
  revenirVersApplications(router);
  expect(router.replace).toHaveBeenCalledWith('/');
  expect(router.back).not.toHaveBeenCalled();
  expect(applicationsOuvertes()).toBe(true);
});

test.each([
  ['etudes', 'absences.jsx'],
  ['etudes', 'calendrier.jsx'],
  ['etudes', 'examens.jsx'],
  ['stage/offres', 'index.jsx'],
])('le retour de %s/%s passe par la feuille, plus par un onglet disparu', (dossier, fichier) => {
  const source = fs.readFileSync(path.join(app, dossier, fichier), 'utf8');
  expect(source).toMatch(/revenirVersApplications\(router\)/);
  expect(source).not.toMatch(/replace\('\/(etudes|ressources)'\)/);
});

test('la route de l\'onglet ne montre rien : elle demande la feuille et revient à Aujourd\'hui', () => {
  const source = fs.readFileSync(path.join(app, '(onglets)', 'applications.jsx'), 'utf8');
  expect(source).toMatch(/ouvrirApplications\(\)/);
  expect(source).toMatch(/<Redirect href="\/" \/>/);
});
