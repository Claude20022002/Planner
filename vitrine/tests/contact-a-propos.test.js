// VIT-16 : page Contact. Adresse de la page, tous les liens « Contact » et « Demander une démonstration » vers elle, l'e-mail
// lu dans commun.json, la faille par le signalement privé de SECURITY.md, aucun champ à compléter, aucun pays ni loi, l'arabe
// vide, et un formulaire sur la seule page Contact dans le site construit (VIT-02, lot 1 : tests/formulaire-contact.test.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, CONTACT, chemin, cheminContact } from '../src/i18n/langues.js';

const VITRINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RACINE = path.join(VITRINE, 'src');
const lire = (...parties) => fs.readFileSync(path.join(RACINE, ...parties), 'utf8');
const charger = (langue, page) => JSON.parse(lire('i18n', langue, `${page}.json`));
const PUBLIEES = ['fr', 'en'];
const PAGE = lire('pages', '[lang]', 'contact.astro');

/** Tous les textes d'un dictionnaire, à plat */
const textes = (noeud) => (typeof noeud === 'string' ? [noeud] : Object.values(noeud ?? {}).flatMap(textes));

/** Tous les fichiers HTML d'un dossier, récursivement */
const pagesHtml = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const chemin = path.join(dossier, e.name);
  return e.isDirectory() ? pagesHtml(chemin) : e.name.endsWith('.html') ? [chemin] : [];
});

test('la page Contact a une adresse dans chaque langue', () => {
  assert.equal(PAGES.contact, 'contact');
  assert.equal(chemin('fr', 'contact'), '/fr/contact/');
  assert.equal(chemin('en', 'contact'), '/en/contact/');
});

test('« Contact » et « Demander une démonstration » mènent à la page, plus à la section de l’accueil', () => {
  assert.deepEqual(CONTACT, { page: 'contact', ancre: '' });
  for (const langue of PUBLIEES) assert.equal(cheminContact(langue), `/${langue}/contact/`);
  for (const langue of PUBLIEES) assert.doesNotMatch(charger(langue, 'accueil').contact.texte, /bientôt|soon/i, langue);
});

test('l’e-mail vient de commun.json et n’est recopié nulle part', () => {
  assert.match(PAGE, /traductions\(lang, 'commun'\)\('contact\.email'\)/);
  assert.match(PAGE, /href=\{`mailto:\$\{email\}`\}/);
  const email = charger('fr', 'commun').contact.email;
  assert.match(email, /@/);
  assert.ok(!PAGE.includes(email), 'adresse recopiée dans contact.astro');
  for (const langue of PUBLIEES) {
    for (const texte of textes(charger(langue, 'contact'))) assert.ok(!texte.includes('@'), `${langue} : ${texte}`);
  }
});

test('la faille passe par le signalement privé de SECURITY.md (R5)', () => {
  const adresse = PAGE.match(/const SIGNALEMENT = '([^']+)'/)?.[1];
  assert.ok(adresse, 'SIGNALEMENT absent');
  assert.ok(fs.readFileSync(path.join(VITRINE, '..', 'SECURITY.md'), 'utf8').includes(adresse), adresse);
  for (const langue of PUBLIEES) {
    const { parcours } = charger(langue, 'contact');
    assert.equal(parcours.liste.length, 4, langue);
    assert.match(parcours.liste[3].texte, /\{signalement\}/, langue);
    assert.notEqual(parcours.signalement, '', langue);
  }
});

test('aucun champ à compléter, aucun pays ni loi, aucun lien écrit dans les textes', () => {
  const interdits = /\[[^\]]*\]|Maroc|Morocco|09-08|CNDP|RGPD|GDPR|France|https?:\/\//i;
  for (const langue of PUBLIEES) {
    for (const texte of textes(charger(langue, 'contact'))) assert.doesNotMatch(texte, interdits, `${langue} : ${texte}`);
  }
});

test('l’arabe affiche le français (textes vides)', () => {
  assert.deepEqual(textes(charger('ar', 'contact')).filter(Boolean), []);
});

test('le site construit n’a de formulaire que sur la page Contact (VIT-02)', () => {
  // En CI, les tests précèdent le build : dist/ n'existe pas encore.
  const dist = path.join(VITRINE, 'dist');
  if (!fs.existsSync(dist)) return;
  assert.ok(fs.existsSync(path.join(dist, 'fr', 'contact', 'index.html')), 'dist/fr/contact/ absent');
  // Seule la balise <form> compte : le catalogue (/fonctionnalites/) a déjà un champ de recherche, sans formulaire.
  const avecFormulaire = pagesHtml(dist).filter((f) => /<form\b/.test(fs.readFileSync(f, 'utf8')));
  const pagesContact = ['ar', 'en', 'fr'].map((l) => path.join(l, 'contact', 'index.html'));
  assert.deepEqual(avecFormulaire.map((f) => path.relative(dist, f)).filter((f) => !pagesContact.includes(f)), []);
});
