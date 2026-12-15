/** Régression du kit : SVG intacts, logo complet sans école, mot seul avec école. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { estSansEcole, fichierMarque, hauteurMot } from './choixMarque.js';

test('Planner générique et identité d’école ne sont pas confondus', () => {
  const generique = { nom: 'Planner', nom_court: 'Planner', logo: null, couleur_principale: null };
  assert.equal(estSansEcole(generique), true);
  assert.equal(estSansEcole({ ...generique, nom: 'École fictive', nom_court: 'École' }), false);
  assert.equal(estSansEcole({ ...generique, logo: { version: 1 } }), false);
  assert.equal(estSansEcole({ ...generique, couleur_principale: '#334155' }), false);
  assert.match(fichierMarque(true, false), /horizontal.svg$/);
  assert.match(fichierMarque(true, true), /horizontal-fonce.svg$/);
  assert.match(fichierMarque(false, false), /mot.svg$/);
  assert.match(fichierMarque(false, true), /mot-blanc.svg$/);
});

test('capitales à 40 % du logo école selon les tracés du SVG', () => {
  for (const hauteur of [26, 28, 32, 42]) assert.ok(Math.abs(hauteurMot(hauteur) * 100 / 108 - hauteur * 0.4) < 0.001);
});

// Empreintes des SVG en fins de ligne LF (celles du dépôt) : Windows les extrait en CRLF, le test retire les « \r »
// des .svg avant le hachage. favicon.ico est binaire et reste comparé à l'octet près.
const empreintesApprouvees = {
  "favicon.ico": "5c615801719e5621da1388543e16344337ccd8d49e338097f63fc1631e408e22",
  "favicon.svg": "7b8d92f249d85bc882419ba4d2997c407032aa89392b59ece32270fcaf5ac2ee",
  "planner-horizontal-fonce.svg": "ebc8713346ac5d36ade909ea5dc06b6e75b609c17f7da5b2e498dc7a2425db93",
  "planner-horizontal.svg": "6edd6974aff7ed3bf91bd51a3c64905930606a219393b42efff8bf0d78941357",
  "planner-mot-blanc.svg": "6bd2b842c0eb72a40e86bd77ccec287ae3f45d7ae5abd6dd5545e5b39efd1719",
  "planner-mot.svg": "e181f8bb7645e530d54030ffbb8866b9237d4d4f82df2f97cd6372b0324cc157"
};
test('les six assets restent identiques au kit approuvé du 11 novembre', () => {
  for (const [fichier, empreinte] of Object.entries(empreintesApprouvees)) {
    let donnees = readFileSync(new URL('../../../public/marque/' + fichier, import.meta.url));
    if (fichier.endsWith('.svg')) donnees = Buffer.from(donnees.toString('utf8').replace(/\r/g, ''), 'utf8');
    assert.equal(createHash('sha256').update(donnees).digest('hex'), empreinte, fichier);
  }
});

test('le logo de fond du lanceur reprend le favicon de la vitrine', () => {
  const lireSvg = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.equal(lireSvg('../../../public/marque/planner-icone-horloge.svg'), lireSvg('../../../../vitrine/public/favicon.svg'));
});
