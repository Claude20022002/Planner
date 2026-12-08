// VIT-02, lot 1 : erreurs du formulaire de contact, corrigées après la grille RI § 9 (PR #448). Régressions : le focus garde
// le contour de la charte (RI-16), aucune couleur hors charte (RI-15), une erreur s'écrit sous son champ dans la langue de la page
// et pas seulement en couleur (RI-20, RI-31), jamais par les bulles du navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleErreur, CHAMPS } from '../src/components/contact/verification.js';

const VITRINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (...parties) => fs.readFileSync(path.join(VITRINE, 'src', ...parties), 'utf8');
const COMPOSANT = lire('components', 'contact', 'FormulaireContact.astro');
const STYLE = COMPOSANT.slice(COMPOSANT.indexOf('<style>'));
const erreurs = (langue) => JSON.parse(lire('i18n', langue, 'contact.json')).formulaire.erreurs;

test('chaque champ vide ou faux donne sa propre erreur, un champ bon aucune', () => {
  assert.equal(cleErreur('nom', { valeur: '   ' }), 'nom');
  assert.equal(cleErreur('nom', { valeur: 'Ada' }), null);
  assert.equal(cleErreur('email', { valeur: '' }), 'emailVide');
  assert.equal(cleErreur('email', { valeur: 'abc', formatFaux: true }), 'emailFaux');
  assert.equal(cleErreur('email', { valeur: 'ada@exemple.test' }), null);
  assert.equal(cleErreur('motif', { valeur: '' }), 'motif');
  assert.equal(cleErreur('motif', { valeur: 'autre' }), null);
  assert.equal(cleErreur('message', { valeur: '\n' }), 'message');
  assert.equal(cleErreur('consentement', { coche: false }), 'consentement');
  assert.equal(cleErreur('consentement', { coche: true }), null);
  assert.deepEqual(CHAMPS, ['nom', 'email', 'motif', 'message', 'consentement']);
});

test('chaque erreur a son texte en FR et en EN, sans « invalide » ni « oups » ; arabe : mêmes clés, vides', () => {
  const cles = ['nom', 'emailVide', 'emailFaux', 'motif', 'message', 'consentement'];
  for (const langue of ['fr', 'en']) {
    assert.deepEqual(Object.keys(erreurs(langue)).sort(), [...cles].sort(), langue);
    for (const cle of cles) {
      assert.ok(erreurs(langue)[cle].trim(), `${langue} : ${cle} vide`);
      assert.doesNotMatch(erreurs(langue)[cle], /invalide|invalid|oups|oops|erreur est survenue|error occurred/i, `${langue} : ${cle}`);
    }
  }
  assert.deepEqual(Object.keys(erreurs('ar')).sort(), [...cles].sort());
  assert.deepEqual(Object.values(erreurs('ar')).filter(Boolean), []);
});

test('le focus garde le contour de la charte et aucune couleur n’est écrite en dur (RI-15, RI-16)', () => {
  assert.doesNotMatch(STYLE, /outline\s*:\s*(none|0)/, 'contour du focus retiré');
  assert.doesNotMatch(STYLE, /#[0-9a-f]{3,8}\b|rgba?\(/i, 'couleur hors des jetons de la charte');
  assert.doesNotMatch(STYLE, /:user-invalid/, 'erreur signalée par la seule couleur');
});

test('les bulles du navigateur ne servent pas : le script vérifie lui-même et écrit sous le champ', () => {
  assert.doesNotMatch(COMPOSANT, /reportValidity/);
  assert.match(COMPOSANT, /noValidate = true/);
});

test('site construit : chaque champ est relié à son message d’erreur (aria-describedby)', () => {
  // En CI, les tests précèdent le build : dist/ n'existe pas encore.
  const fichier = path.join(VITRINE, 'dist', 'fr', 'contact', 'index.html');
  if (!fs.existsSync(fichier)) return;
  const html = fs.readFileSync(fichier, 'utf8');
  for (const nom of CHAMPS) {
    const champ = html.match(new RegExp(`<(?:input|select|textarea)\\b[^>]*\\bname="${nom}"[^>]*>`))?.[0];
    assert.ok(champ, `champ ${nom} absent`);
    assert.match(champ, new RegExp(`aria-describedby="[^"]*\\bcontact-${nom}-erreur\\b`), nom);
    assert.match(html, new RegExp(`<p class="erreur"[^>]*id="contact-${nom}-erreur"[^>]*hidden`), `bloc d'erreur de ${nom}`);
  }
});
