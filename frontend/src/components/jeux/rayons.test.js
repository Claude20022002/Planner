/** Catalogue des jeux du prof (MOB-25 lot C) : une de la semaine, rayons, recherche, reprise, images. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { DOMAINES, JEUX } from '../../../../shared/jeux/catalogue.js';
import { accrocheDe } from '../../../../shared/jeux/accroches.js';
import { chercherJeux, imageDuJeu, jeuDeLaSemaine, jeuxAReprendre, jeuxDuCatalogue, phraseDuJeu, rayonsDesJeux } from './rayons.js';

// Forme de l'accueil servi : ni domaine, ni cycles, ni défis
const accueil = (reussis = {}) => JEUX.map(({ code, titre, resume, defis }) => (
  { code, titre, resume, progression: { reussis: reussis[code] ?? 0, total: defis.length, points: 0 } }
));
const jeux = jeuxDuCatalogue(accueil());
const codes = (liste) => liste.map((jeu) => jeu.code);

test('chaque jeu du catalogue a une image, une accroche dans les deux langues, et paraît dans un seul rayon', () => {
  for (const { code } of JEUX) {
    assert.ok(existsSync(fileURLToPath(imageDuJeu(code))), `image de ${code}`);
    assert.ok(accrocheDe(code, 'fr') && accrocheDe(code, 'en'), `accroche de ${code}`);
  }
  assert.deepEqual(codes(rayonsDesJeux(jeux).flatMap((r) => r.jeux)).sort(), codes(JEUX).sort());
});

test('les rayons suivent l\'ordre des domaines ; un domaine sans jeu n\'a pas de rayon', () => {
  assert.deepEqual(rayonsDesJeux(jeux).map((r) => r.code), DOMAINES.map((d) => d.code));
  assert.deepEqual(rayonsDesJeux(jeux.filter((j) => j.domaine !== 'informatique')).map((r) => r.code), DOMAINES.slice(1).map((d) => d.code));
  assert.deepEqual(rayonsDesJeux([]), []);
});

test('un jeu ajouté va seul dans son rayon ; un jeu de deux cycles n\'y est qu\'une fois', () => {
  const neuf = { code: 'jeu-neuf', cycles: ['lycee', 'superieur'], domaine: 'intelligence-artificielle', titre: { fr: 'Neuf' } };
  const rayon = rayonsDesJeux([...jeux, neuf]).find((r) => r.code === 'intelligence-artificielle');
  assert.equal(codes(rayon.jeux).filter((c) => c === 'jeu-neuf').length, 1);
});

test('un code inconnu du catalogue commun est omis, une liste absente donne une liste vide', () => {
  assert.deepEqual(jeuxDuCatalogue([{ code: 'inconnu', progression: {} }]), []);
  assert.deepEqual(jeuxDuCatalogue(undefined), []);
});

test('le jeu à la une est le même du lundi au dimanche, puis passe au suivant du catalogue', () => {
  const lundi = new Date(2026, 11, 21, 0, 1);
  const une = jeuDeLaSemaine(jeux, lundi);
  assert.equal(lundi.getDay(), 1);
  assert.equal(jeuDeLaSemaine(jeux, new Date(2026, 11, 27, 23, 59)).code, une.code);
  assert.equal(jeuDeLaSemaine([...jeux].reverse(), lundi).code, une.code);
  const rang = codes(JEUX).indexOf(une.code);
  assert.equal(jeuDeLaSemaine(jeux, new Date(2026, 11, 28)).code, JEUX[(rang + 1) % JEUX.length].code);
  const vus = JEUX.map((_, i) => jeuDeLaSemaine(jeux, new Date(2026, 11, 21 + 7 * i)).code);
  assert.equal(new Set(vus).size, JEUX.length);
  assert.equal(jeuDeLaSemaine([], lundi), null);
});

test('à reprendre : les jeux commencés, ni les neufs ni les finis', () => {
  const liste = jeuxDuCatalogue(accueil({ 'terminal-linux': 12, 'quete-sql': 1, 'robot-route': 3 }));
  assert.deepEqual(codes(jeuxAReprendre(liste)).sort(), ['quete-sql', 'terminal-linux']);
});

test('recherche : sans accent ni casse, dans la langue de l\'écran ; sans résultat, une liste vide', () => {
  assert.deepEqual(codes(chercherJeux(jeux, 'REQUETE', 'fr')), ['quete-sql']);
  assert.ok(codes(chercherJeux(jeux, 'terminal linux', 'fr')).includes('terminal-linux'));
  assert.deepEqual(codes(chercherJeux(jeux, 'Perfect Query', 'en')), ['quete-sql']);
  assert.deepEqual(chercherJeux(jeux, 'zzz', 'fr'), []);
  assert.equal(chercherJeux(jeux, '   ', 'fr').length, jeux.length);
});

test('un jeu sans accroche garde son résumé', () => {
  assert.equal(phraseDuJeu({ code: 'jeu-neuf', resume: { fr: 'Résumé.' } }, 'fr'), 'Résumé.');
});
