/** EDT-06 : pages imprimées des convocations et des listes d'émargement, en trois langues. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGUES_IMPRESSION, dateEnLettres, langueImpression, pageConvocations, pageEmargement } from './imprimerConvocations.js';

const examen = { titre: 'Examen <final>', cours: { code: 'ALG', nom: 'Algèbre' }, date: '2027-05-10', heure_debut: '09:00', heure_fin: '11:00', heure_convocation: '08:30' };
const ecole = { nom: 'École fictive', nom_court: 'EF' };
const convocations = [
  { nom: 'Aubert', prenom: 'Léo', numero: 'E-12', salle: 'B204', place: 12 },
  { nom: 'Colin', prenom: 'Inès', numero: null, salle: 'B204', place: 3 },
];
const salles = [{ salle: 'B204', surveillants: [{ nom: 'Garnier', prenom: 'Lina' }], etudiants: [{ place: 1, nom: 'Aubert', prenom: 'Léo', numero: 'E-12' }, { place: 2, nom: 'Colin', prenom: 'Inès', numero: null }] }];
const texteSeul = (html) => html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, ' ');

test('une convocation par page, avec la salle, la place, les heures et le module ; le HTML est échappé', () => {
  const html = pageConvocations({ examen, convocations, ecole, langue: 'fr' });
  assert.equal((html.match(/<section class="page">/g) || []).length, 2);
  for (const attendu of ['Convocation — Léo Aubert', 'B204', '>12<', '08:30', '09:00 – 11:00', 'ALG — Algèbre', 'E-12']) assert.ok(html.includes(attendu), attendu);
  assert.ok(html.includes('Examen &lt;final&gt;'));
  assert.ok(!html.includes('<final>'));
});

test('sans numéro, la ligne du numéro disparaît', () => {
  const html = pageConvocations({ examen, convocations: [convocations[1]], ecole, langue: 'fr' });
  assert.ok(!html.includes('N°'));
});

test('en arabe : droite à gauche, chiffres latins dans la date, les heures et les places', () => {
  const html = pageConvocations({ examen, convocations, ecole, langue: 'ar' });
  assert.ok(html.includes('<html lang="ar" dir="rtl">'));
  assert.ok(html.includes('استدعاء'));
  assert.match(dateEnLettres('2027-05-10', 'ar'), /10/);
  assert.match(dateEnLettres('2027-05-10', 'ar'), /2027/);
  assert.ok(!/[٠-٩]/.test(texteSeul(html)), 'aucun chiffre arabe-indien');
  assert.ok(html.includes('08:30'));
});

test('en français et en anglais : gauche à droite', () => {
  assert.ok(pageConvocations({ examen, convocations, ecole, langue: 'fr' }).includes('<html lang="fr" dir="ltr">'));
  assert.ok(pageConvocations({ examen, convocations, ecole, langue: 'en-GB' }).includes('<html lang="en" dir="ltr">'));
});

test('langue inconnue : le français ; les trois langues sont proposées', () => {
  assert.equal(langueImpression('de'), 'fr');
  assert.equal(langueImpression(undefined), 'fr');
  assert.deepEqual(LANGUES_IMPRESSION, ['fr', 'en', 'ar']);
});

test("liste d'émargement : place, nom, prénom, numéro, signature, surveillants et pied à remplir", () => {
  const html = pageEmargement({ examen, salles, ecole, langue: 'fr' });
  const entetes = [...html.matchAll(/<th(?: class="signature")?>([^<]+)<\/th>/g)].map((m) => m[1]).slice(-5);
  assert.deepEqual(entetes, ['Place', 'Nom', 'Prénom', 'N°', 'Signature']);
  for (const attendu of ['Liste d’émargement — Salle B204', 'Lina Garnier', 'Inscrits', 'Présents', 'Absents', 'Signatures des surveillants']) assert.ok(html.includes(attendu), attendu);
});

test('liste à afficher : sans signature ni pied', () => {
  const html = pageEmargement({ examen, salles, ecole, langue: 'fr', affichage: true });
  assert.ok(html.includes('Liste de la salle — Salle B204'));
  assert.ok(!html.includes('Signature'));
  assert.ok(!html.includes('Inscrits'));
});

test('aucun mot « étudiant » ni « élève » dans les documents, dans aucune langue (question 12)', () => {
  const interdits = /étudiant|élève|student|pupil|طالب|تلميذ/i;
  for (const langue of LANGUES_IMPRESSION) {
    for (const html of [pageConvocations({ examen, convocations, ecole, langue }), pageEmargement({ examen, salles, ecole, langue }), pageEmargement({ examen, salles, ecole, langue, affichage: true })]) {
      assert.ok(!interdits.test(texteSeul(html)), `${langue} : ${texteSeul(html).match(interdits)}`);
    }
  }
});
