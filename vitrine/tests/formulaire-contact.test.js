// VIT-02, lot 1 : formulaire de contact sans serveur. Composition du mailto: (encodage, coupe à 2 000 caractères, rien pour
// la faille), textes du formulaire (mêmes clés en FR et EN, arabe vide, aucun champ à compléter), adresse lue dans commun.json,
// et, sur le site construit, un seul <form> sans action, cinq champs requis avec leur <label>.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { composerMailto, remplirCorps, LONGUEUR_MAX, MOTIF_FAILLE } from '../src/components/contact/courriel.js';
import { forme } from '../src/i18n/traduire.js';

const VITRINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RACINE = path.join(VITRINE, 'src');
const lire = (...parties) => fs.readFileSync(path.join(RACINE, ...parties), 'utf8');
const formulaire = (langue) => JSON.parse(lire('i18n', langue, 'contact.json')).formulaire;
const COMPOSANT = lire('components', 'contact', 'FormulaireContact.astro');
const PAGE = lire('pages', '[lang]', 'contact.astro');

/** Tous les textes d'un dictionnaire, à plat */
const textes = (noeud) => (typeof noeud === 'string' ? [noeud] : Object.values(noeud ?? {}).flatMap(textes));

const REGLAGES = {
  email: 'equipe@exemple.test',
  objets: { demonstration: 'Démonstration de Planner', autre: 'Autre demande' },
  corps: 'Nom : {nom}\nE-mail : {email}\n\n{message}',
};

test('le mailto: encode l’objet et le corps, vers l’adresse donnée', () => {
  const adresse = composerMailto(REGLAGES, { motif: 'demonstration', nom: ' Ada ', email: 'ada@exemple.test', message: 'Bonjour & merci ?' });
  assert.ok(adresse.startsWith('mailto:equipe@exemple.test?subject='), adresse);
  const parametres = new URLSearchParams(adresse.split('?')[1]);
  assert.equal(parametres.get('subject'), 'Démonstration de Planner');
  assert.equal(parametres.get('body'), 'Nom : Ada\nE-mail : ada@exemple.test\n\nBonjour & merci ?');
  assert.doesNotMatch(adresse, /[ &]merci|\n/, 'texte non encodé');
});

test('le message est coupé à 2 000 caractères', () => {
  assert.equal(LONGUEUR_MAX, 2000);
  const corps = remplirCorps('{message}', { message: 'a'.repeat(LONGUEUR_MAX + 500) });
  assert.equal(corps.length, LONGUEUR_MAX);
});

test('le motif « faille » et un motif inconnu ne préparent aucun e-mail', () => {
  assert.equal(composerMailto(REGLAGES, { motif: MOTIF_FAILLE, nom: 'A', email: 'a@b.test', message: 'x' }), null);
  assert.equal(composerMailto(REGLAGES, { motif: 'inconnu', nom: 'A', email: 'a@b.test', message: 'x' }), null);
});

test('les motifs : démonstration, école, partenariat, faille, puis « Autre » en dernier ; seule la faille n’a pas d’objet', () => {
  for (const langue of ['fr', 'en']) {
    const motifs = formulaire(langue).motifs;
    assert.deepEqual(motifs.map((m) => m.valeur), ['demonstration', 'ecole', 'partenariat', MOTIF_FAILLE, 'autre'], langue);
    assert.deepEqual(motifs.filter((m) => !m.objet).map((m) => m.valeur), [MOTIF_FAILLE], langue);
  }
});

test('textes : mêmes clés en FR, EN et AR, arabe vide, modèles complets, aucun champ à compléter ni adresse écrite', () => {
  assert.deepEqual(forme(formulaire('en')), forme(formulaire('fr')));
  assert.deepEqual(forme(formulaire('ar')), forme(formulaire('fr')));
  assert.deepEqual(textes(formulaire('ar')).filter(Boolean), []);
  for (const langue of ['fr', 'en']) {
    const f = formulaire(langue);
    for (const cle of ['{nom}', '{email}', '{message}']) assert.ok(f.corps.includes(cle), `${langue} : ${cle}`);
    assert.ok(f.compteur.includes('{n}'), langue);
    assert.ok(f.consentement.includes('{confidentialite}'), langue);
    for (const texte of textes(f)) assert.doesNotMatch(texte, /\[[^\]]*\]|@|https?:\/\//, `${langue} : ${texte}`);
  }
});

test('l’adresse du mailto: vient de commun.json, et la faille du lien de SECURITY.md (via la page)', () => {
  assert.match(PAGE, /<FormulaireContact t=\{t\} email=\{email\} [^>]*signalement=\{SIGNALEMENT\}/);
  assert.doesNotMatch(COMPOSANT, /[\w.+-]+@[\w-]+\.[a-z]/i, 'adresse écrite dans le composant');
  assert.ok(!COMPOSANT.includes('github.com'), 'lien de signalement recopié dans le composant');
});

test('site construit : un seul <form> sans action, cinq champs requis, chacun avec son <label>', () => {
  // En CI, les tests précèdent le build : dist/ n'existe pas encore.
  const fichier = path.join(VITRINE, 'dist', 'fr', 'contact', 'index.html');
  if (!fs.existsSync(fichier)) return;
  const html = fs.readFileSync(fichier, 'utf8');
  const formulaires = html.match(/<form\b[^>]*>/g) ?? [];
  assert.equal(formulaires.length, 1);
  assert.doesNotMatch(formulaires[0], /\baction=/);
  const requis = [...html.matchAll(/<(input|select|textarea)\b[^>]*\brequired\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(requis.length, 5, requis.join('\n'));
  for (const champ of requis.filter((c) => !/type="checkbox"/.test(c))) {
    const id = champ.match(/\bid="([^"]+)"/)?.[1];
    assert.ok(id && html.includes(`for="${id}"`), `label absent : ${champ}`);
  }
  assert.match(html, /<label class="case[^"]*"[^>]*>\s*<input[^>]*type="checkbox"/, 'case de consentement hors de son label');
});
