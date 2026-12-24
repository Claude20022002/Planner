// Tests de scripts/audit.mjs (plan fix-audit-dependances, § 4) : vert avec l'exception de picomatch, rouge sans elle,
// rouge après l'expiration, rouge dès qu'une version hors de la plage de l'avis est publiée, sauf correctif
// bloqué par un parent et vérifié (« bloque_par », QUA-19). Sans réseau.
// Lancement : node --test scripts/tests/audit.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { evaluer, dansPlage, avisDuRapport, defautsException, verifierBlocage, cleAvis, FICHIER_EXCEPTIONS } from '../audit.mjs';

const PICOMATCH = {
  source: 1247710,
  name: 'picomatch',
  dependency: 'picomatch',
  title: 'picomatch vulnerable to ReDoS through single-branch repeated extglobs',
  url: 'https://github.com/advisories/GHSA-fc5q-39xc-vjpf',
  severity: 'high',
  range: '<=4.0.7',
};

// Forme du rapport de « npm audit --omit=dev --json » sur backend/ le 18 nov. 2026, réduite
const rapport = (...ajouts) => ({
  vulnerabilities: {
    fdir: { name: 'fdir', severity: 'high', via: ['picomatch'] },
    picomatch: { name: 'picomatch', severity: 'high', via: [PICOMATCH], fixAvailable: { name: 'umzug', version: '3.8.2' } },
    tinyglobby: { name: 'tinyglobby', severity: 'high', via: ['fdir', 'picomatch'] },
    umzug: { name: 'umzug', severity: 'high', via: ['tinyglobby'] },
    ...Object.fromEntries(ajouts.map((v) => [v.name, { name: v.name, severity: v.severity, via: [v] }])),
  },
});

const EXCEPTION = {
  dossier: 'backend',
  avis: 'GHSA-fc5q-39xc-vjpf',
  paquet: 'picomatch',
  chemin: 'umzug > tinyglobby > picomatch',
  raison: 'motif constant',
  revue: '2026-11-18',
  expire: '2026-12-18',
};

const cas = (changements = {}) => ({
  rapport: rapport(),
  exceptions: [EXCEPTION],
  dossier: 'backend',
  aujourdhui: '2026-11-18',
  dernieresVersions: { picomatch: '4.0.7' },
  ...changements,
});

test("vert avec l'exception de picomatch, tant que la dernière version reste touchée", () => {
  const { erreurs, notes } = evaluer(cas());
  assert.deepEqual(erreurs, []);
  assert.ok(notes.some((n) => n.includes('exception tenue jusqu\'au 2026-12-18')));
});

test("rouge si l'on retire l'exception de picomatch", () => {
  const { erreurs } = evaluer(cas({ exceptions: [] }));
  assert.equal(erreurs.length, 1);
  assert.match(erreurs[0], /faille high non listée : GHSA-fc5q-39xc-vjpf/);
});

test("une exception d'un autre dossier ne couvre pas la faille", () => {
  const { erreurs } = evaluer(cas({ exceptions: [{ ...EXCEPTION, dossier: 'vitrine' }] }));
  assert.match(erreurs[0], /non listée/);
});

test("rouge dès le lendemain de l'expiration, vert le jour même", () => {
  assert.deepEqual(evaluer(cas({ aujourdhui: '2026-12-18' })).erreurs, []);
  const { erreurs } = evaluer(cas({ aujourdhui: '2026-12-19' }));
  assert.equal(erreurs.length, 1);
  assert.match(erreurs[0], /expirée le 2026-12-18/);
});

test('rouge quand une exception expirée ne correspond plus à aucune faille', () => {
  const { erreurs } = evaluer(cas({ rapport: { vulnerabilities: {} }, aujourdhui: '2027-01-01' }));
  assert.match(erreurs[0], /expirée/);
});

test("rouge dès qu'une version hors de la plage de l'avis est publiée, même si npm propose un autre « correctif »", () => {
  const { erreurs } = evaluer(cas({ dernieresVersions: { picomatch: '4.0.8' } }));
  assert.equal(erreurs.length, 1);
  assert.match(erreurs[0], /picomatch 4\.0\.8 est publiée, hors de la plage « <=4\.0\.7 »/);
});

test('rouge si la dernière version publiée est inconnue (npm view en échec)', () => {
  const { erreurs } = evaluer(cas({ dernieresVersions: {} }));
  assert.match(erreurs[0], /dernière version publiée de picomatch inconnue/);
});

test('une faille moyenne est affichée sans bloquer ; une nouvelle faille haute bloque', () => {
  const moyenne = { source: 1, name: 'qs', title: 'qs', url: 'https://github.com/advisories/GHSA-aaaa-bbbb-cccc', severity: 'moderate', range: '<6.17.1' };
  const haute = { source: 2, name: 'autre', title: 'autre', url: 'https://github.com/advisories/GHSA-dddd-eeee-ffff', severity: 'critical', range: '<2.0.0' };
  assert.deepEqual(evaluer(cas({ rapport: rapport(moyenne) })).erreurs, []);
  const { erreurs } = evaluer(cas({ rapport: rapport(haute) }));
  assert.equal(erreurs.length, 1);
  assert.match(erreurs[0], /faille critical non listée : GHSA-dddd-eeee-ffff/);
});

test('une exception de plus de 30 jours, ou mal écrite, fait échouer', () => {
  assert.match(evaluer(cas({ exceptions: [{ ...EXCEPTION, expire: '2026-12-19' }] })).erreurs[0], /31 jours/);
  assert.match(evaluer(cas({ exceptions: [{ ...EXCEPTION, raison: '' }] })).erreurs[0], /champ « raison » manquant/);
  assert.match(evaluer(cas({ exceptions: [{ ...EXCEPTION, expire: '18/12/2026' }] })).erreurs[0], /AAAA-MM-JJ/);
});

test('une exception sans faille correspondante est signalée, sans bloquer', () => {
  const { erreurs, notes } = evaluer(cas({ rapport: { vulnerabilities: {} } }));
  assert.deepEqual(erreurs, []);
  assert.ok(notes.some((n) => n.includes('à retirer')));
});

test('chaque avis est compté une fois, à son paquet, et pas aux paquets qui en héritent', () => {
  assert.deepEqual(avisDuRapport(rapport()), [
    { avis: 'GHSA-fc5q-39xc-vjpf', paquet: 'picomatch', plage: '<=4.0.7', gravite: 'high', titre: PICOMATCH.title },
  ]);
});

test('plages des avis', () => {
  assert.equal(dansPlage('4.0.7', '<=4.0.7'), true);
  assert.equal(dansPlage('4.0.8', '<=4.0.7'), false);
  assert.equal(dansPlage('2.3.1', '>=2.0.0 <2.3.2 || >=4.0.0 <4.0.8'), true);
  assert.equal(dansPlage('3.0.0', '>=2.0.0 <2.3.2 || >=4.0.0 <4.0.8'), false);
  assert.equal(dansPlage('4.0.7', '>=2.0.0 <2.3.2 || >=4.0.0 <4.0.8'), true);
  assert.equal(dansPlage('1.0.0', '*'), true);
  assert.equal(dansPlage('v6.17.1', '<6.17.1'), false);
  assert.throws(() => dansPlage('4.0.7', '^4.0.0'), /plage illisible/);
  assert.throws(() => dansPlage('latest', '<=4.0.7'), /version illisible/);
});

test('deploy/audit-exceptions.json : chaque exception est complète et couvre 30 jours au plus', () => {
  const { exceptions } = JSON.parse(fs.readFileSync(FICHIER_EXCEPTIONS, 'utf8'));
  assert.ok(Array.isArray(exceptions));
  for (const e of exceptions) assert.deepEqual(defautsException(e), [], `${e.avis} (${e.dossier})`);
});

// ── « bloque_par » (QUA-19, décision du chef du 23 déc. 2026) ─────────────────────────────────

const DOMUTILS = {
  source: 3, name: 'domutils', title: 'domutils removeSubsets', severity: 'high', range: '>=1.3.0 <=4.0.2',
  url: 'https://github.com/advisories/GHSA-42h4-gpjh-8xhf',
};
const EXCEPTION_BLOQUEE = {
  dossier: 'mobile', avis: 'GHSA-42h4-gpjh-8xhf', paquet: 'domutils', chemin: 'react-native-svg > css-select > domutils',
  raison: 'logos SVG livrés avec l\'application', revue: '2026-12-23', expire: '2027-01-22', bloque_par: ['react-native-svg', 'css-select'],
};
const casBloque = (blocage) => ({
  rapport: { vulnerabilities: { domutils: { name: 'domutils', severity: 'high', via: [DOMUTILS] } } },
  exceptions: [EXCEPTION_BLOQUEE], dossier: 'mobile', aujourdhui: '2026-12-23',
  dernieresVersions: { domutils: '4.1.2' }, blocages: blocage ? { [cleAvis(DOMUTILS.url.slice(-19), 'domutils')]: blocage } : {},
});

test('correctif publié mais bloqué par le parent, vérifié : vert', () => {
  const { erreurs, notes } = evaluer(casBloque({ bloque: true, detail: 'css-select@5.2.2 > domutils@3.2.2' }));
  assert.deepEqual(erreurs, []);
  assert.ok(notes.some((n) => n.includes('corrigé mais bloqué')));
});

test('le parent admet la version corrigée : rouge', () => {
  const { erreurs } = evaluer(casBloque({ bloque: false, detail: 'css-select@7.0.0 > domutils@4.1.2' }));
  assert.match(erreurs[0], /domutils n'est plus bloqué/);
});

test('blocage non vérifié (réseau, verrou) : rouge', () => {
  assert.match(evaluer(casBloque(undefined)).erreurs[0], /non vérifié/);
});

test('« bloque_par » mal écrit : rouge', () => {
  assert.match(defautsException({ ...EXCEPTION_BLOQUEE, bloque_par: [] }).join(), /bloque_par/);
  assert.match(defautsException({ ...EXCEPTION_BLOQUEE, bloque_par: 'css-select' }).join(), /bloque_par/);
});

// Registre fictif : react-native-svg 15.x tire css-select ^5.1.0, qui tire domutils ^3.0.1 ; css-select 7 tire ^4.0.2
const registre = (svgVersCssSelect) => ({
  plusHauteVersion: (nom, plage) => ({ 'react-native-svg@^15.16.0': '15.16.2', 'css-select@^5.1.0': '5.2.2', 'css-select@^7.0.0': '7.0.0',
    'domutils@^3.0.1': '3.2.2', 'domutils@^4.0.2': '4.1.2' })[`${nom}@${plage}`],
  dependances: (nom, version) => ({ 'react-native-svg@15.16.2': { 'css-select': svgVersCssSelect },
    'css-select@5.2.2': { domutils: '^3.0.1' }, 'css-select@7.0.0': { domutils: '^4.0.2' } })[`${nom}@${version}`],
});
const blocage = (svgVersCssSelect) => verifierBlocage({ chaine: ['react-native-svg', 'css-select'], paquet: 'domutils',
  plageAvis: '>=1.3.0 <=4.0.2', installee: '15.16.0', ...registre(svgVersCssSelect) });

test('la chaîne suit la plus haute version permise à chaque maillon', () => {
  const r = blocage('^5.1.0');
  assert.equal(r.bloque, true);
  assert.match(r.detail, /react-native-svg@15\.16\.2 > css-select@5\.2\.2 .* > domutils@3\.2\.2/);
  assert.equal(blocage('^7.0.0').bloque, false);
});

test('un maillon qui ne dépend plus du suivant casse la chaîne : non bloqué', () => {
  const r = blocage(undefined);
  assert.equal(r.bloque, false);
  assert.match(r.detail, /ne dépend plus de css-select/);
});
