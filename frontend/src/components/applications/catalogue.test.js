/**
 * Catalogue par rôle (ADM-01 lot d) : une application par rôle propriétaire, propriétaires d'abord, une adresse
 * une seule fois, des rubriques visibles par les droits de leur page ; recherche traduite sans mutation.
 * Les comptes réels de chaque rôle (droits calculés par la matrice) : backend/tests/unit/droitsDuSite.test.js.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APPLICATIONS, construireApplications, regleDeLaPage, trouverApplication, filtrerApplications } from './catalogue.js';
import { RUBRIQUES } from '../layouts/navigation/rubriques.js';
import fr from '../../i18n/applications.fr.js';
import en from '../../i18n/applications.en.js';
import ar from '../../i18n/applications.ar.js';
import frGeneral from '../../i18n/fr.js';
import enGeneral from '../../i18n/en.js';

const rubrique = (app, key, path, extra = {}) => ({ app, key, path, ...extra });
const rubriques = [
  rubrique('direction', 'nav.dashboard', '/dashboard/admin'),
  rubrique('scolarite', 'nav.students', '/gestion/etudiants'),
  rubrique('pedagogie', 'nav.courses', '/gestion/cours'),
  rubrique('pedagogie', 'nav.tracking', '/gestion/suivi'),
  rubrique('planification', 'nav.timetables', '/gestion/emplois-du-temps', { aussi: ['/gestion/affectations'] }),
  rubrique('comptabilite', 'nav.tracking', '/gestion/suivi'),
  rubrique('enseignant', 'nav.myClasses', '/mes-classes'),
  rubrique('enseignant', 'nav.myQuizzes', '/studio-quiz'),
  rubrique('etudiant', 'nav.takeQuiz', '/quiz'),
];
const tout = { roles: ['direction', 'scolarite', 'resp_pedagogique', 'resp_planification', 'comptabilite', 'enseignant'],
  droits: ['planning.valider', 'etudiants.lire', 'referentiel.ecrire', 'suivi.gerer', 'vacataires.exporter', 'planning.lire', 'presences.saisir', 'quiz.creer'] };
const catalogue = construireApplications(tout, rubriques);
const t = (langue) => (cle) => {
  const dictionnaire = cle.startsWith('applications.') ? { applications: langue } : (langue === fr ? frGeneral : enGeneral);
  return cle.split('.').reduce((v, k) => v?.[k], dictionnaire) ?? '';
};

test('douze applications, chacune nommée et résumée dans les trois langues', () => {
  assert.equal(APPLICATIONS.length, 12);
  for (const [id] of APPLICATIONS) {
    for (const langue of [fr, en, ar]) assert.ok(langue[id]?.titre && langue[id]?.resume, id);
  }
});

test('chaque rubrique du site est dans une application connue, et une adresse au plus une fois par application', () => {
  const ids = APPLICATIONS.map(([id]) => id);
  for (const r of RUBRIQUES) assert.ok(ids.includes(r.app), `${r.path} : ${r.app}`);
  for (const id of ids) {
    const chemins = RUBRIQUES.filter((r) => r.app === id).map((r) => r.path);
    assert.equal(new Set(chemins).size, chemins.length, id);
  }
});

test('aucune rubrique ne s\'ouvre à tout compte par oubli : règle propre, règle de sa page, ou condition', () => {
  for (const r of RUBRIQUES) assert.ok(r.regle || regleDeLaPage(r.path) || r.si, `${r.app} : ${r.path}`);
});

test('une adresse n\'apparaît qu\'une fois dans la grille, dans la première application du compte', () => {
  const chemins = catalogue.flatMap((a) => a.rubriques.map((r) => r.path));
  assert.equal(new Set(chemins).size, chemins.length);
  assert.ok(catalogue.find((a) => a.id === 'pedagogie').rubriques.some((r) => r.path === '/gestion/suivi'));
  assert.equal(catalogue.find((a) => a.id === 'comptabilite'), undefined);
});

test('les applications dont le compte a le rôle propriétaire viennent d\'abord', () => {
  const comptable = { roles: ['comptabilite'], droits: ['vacataires.exporter'] };
  assert.deepEqual(construireApplications(comptable, rubriques).map((a) => a.id), ['comptabilite']);
  const lecteur = { roles: ['comptabilite', 'resp_planification'], droits: ['vacataires.exporter', 'suivi.gerer', 'planning.lire'] };
  assert.deepEqual(construireApplications(lecteur, rubriques).map((a) => a.id), ['planification', 'comptabilite']);
});

test('les droits seuls ouvrent les rubriques : la valeur `role` n\'y fait rien', () => {
  assert.deepEqual(construireApplications({ role: 'admin' }, rubriques), []);
  const etudiant = construireApplications({ roles: ['etudiant'], droits: [] }, rubriques);
  assert.deepEqual(etudiant.map((a) => a.id), ['etudiant']);
  assert.equal(trouverApplication(etudiant, '/gestion/utilisateurs'), undefined);
});

test('une condition (`si`) et une règle propre (`regle`) s\'ajoutent à la page', () => {
  const liste = [rubrique('pedagogie', 'projetsFiliere.titre', '/projets-filiere', { si: (_u, c) => c.accesProjets }),
    rubrique('scolarite', 'nav.announcements', '/annonces', { regle: { droits: ['annonces.ecole'] } })];
  assert.deepEqual(construireApplications({ droits: [] }, liste), []);
  assert.deepEqual(construireApplications({ droits: ['annonces.ecole'] }, liste, { accesProjets: true }).map((a) => a.id), ['scolarite', 'pedagogie']);
  assert.equal(construireApplications({ droits: [] }, liste, { accesProjets: true })[0].rubriques[0].si, undefined, 'la condition ne part pas dans le menu');
});

test('les alias et sous-pages retrouvent leur application ; les pages communes, aucune', () => {
  assert.equal(trouverApplication(catalogue, '/gestion/affectations?mois=01').id, 'planification');
  assert.equal(trouverApplication(catalogue, '/mes-classes/12/4').id, 'enseignant');
  assert.equal(trouverApplication(catalogue, '/studio-quiz/42').id, 'enseignant');
  assert.equal(trouverApplication(catalogue, '/mes-classes-inconnues'), undefined);
  assert.equal(trouverApplication(catalogue, '/parametres'), undefined);
  assert.equal(trouverApplication(catalogue, '/applications'), undefined);
});

test('la recherche ignore accents et casse, cherche les rubriques, suit la langue', () => {
  assert.deepEqual(filtrerApplications(catalogue, '  ETUDIANTS ', t(fr)).map((a) => a.id), ['scolarite']);
  assert.equal(filtrerApplications(catalogue, 'scheduling', t(en))[0].id, 'planification');
  assert.equal(filtrerApplications(catalogue, 'scheduling', t(fr)).length, 0);
  assert.equal(filtrerApplications(catalogue, 'impossible', t(fr)).length, 0);
  assert.deepEqual(filtrerApplications(catalogue, ' ', t(fr)), catalogue);
});

test('ni classement ni recherche ne modifient les rubriques', () => {
  const initial = JSON.stringify(rubriques);
  filtrerApplications(catalogue, 'cours', t(fr));
  construireApplications(tout, rubriques);
  assert.equal(JSON.stringify(rubriques), initial);
});
