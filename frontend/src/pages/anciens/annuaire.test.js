/**
 * Contrôle de la grille d'interface (RI-41, RI-42) pour les écrans de STA-04 : les trois langues
 * portent les mêmes clés, l'arabe est réellement écrit et donne les six formes du pluriel, les
 * écrans n'emploient aucune propriété physique de style et isolent les textes libres par `dir`.
 * Le test lit les dictionnaires et les sources : le site n'a pas de DOM en test unitaire.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fr from '../../i18n/annuaire.fr.js';
import en from '../../i18n/annuaire.en.js';
import ar from '../../i18n/annuaire.ar.js';
import { LANGUES_ECRITES, directionDe } from '../../i18n/langues.js';

const dossier = dirname(fileURLToPath(import.meta.url));
const ecrans = readdirSync(dossier)
    .filter((nom) => nom.endsWith('.jsx'))
    .sort();
const sources = Object.fromEntries(ecrans.map((nom) => [nom, readFileSync(join(dossier, nom), 'utf8')]));

/** Aplatit un dictionnaire en [[chemin, valeur], …], feuilles seules. */
const feuilles = (objet, prefixe = '') =>
    Object.entries(objet).flatMap(([cle, valeur]) => {
        const chemin = prefixe ? `${prefixe}.${cle}` : cle;
        return valeur && typeof valeur === 'object' && !Array.isArray(valeur) ? feuilles(valeur, chemin) : [[chemin, valeur]];
    });

const cles = (dictionnaire) => feuilles(dictionnaire).map(([chemin]) => chemin).sort();

const valeurDe = (dictionnaire, chemin) =>
    chemin.split('.').reduce((noeud, cle) => (noeud && typeof noeud === 'object' ? noeud[cle] : undefined), dictionnaire);

/** Une clé existe en `chemin`, ou sous sa forme plurielle `chemin_one` / `chemin_other`. */
const existe = (dictionnaire, chemin) =>
    typeof valeurDe(dictionnaire, chemin) === 'string' ||
    ['_one', '_other'].some((suffixe) => typeof valeurDe(dictionnaire, `${chemin}${suffixe}`) === 'string');

const ARABE = /[\u0600-\u06FF]/;
// L'arabe distingue six formes de pluriel : un dictionnaire à deux formes retombe en français
const PLURIELS = ['zero', 'one', 'two', 'few', 'many', 'other'];

test('les trois écrans sont présents', () => {
    assert.deepEqual(ecrans, ['Annuaire.jsx', 'CarteAncien.jsx', 'MaFiche.jsx']);
});

test("l'anglais et le français portent les mêmes clés, et l'arabe les couvre toutes", () => {
    assert.deepEqual(cles(en), cles(fr), "l'anglais n'a pas les mêmes clés que le français");
    for (const cle of cles(fr)) assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
});

test("l'arabe donne les six formes du pluriel", () => {
    const bases = [...new Set(feuilles(ar).map(([chemin]) => chemin).filter((chemin) => chemin.endsWith('_one')).map((chemin) => chemin.slice(0, -'_one'.length)))];
    assert.ok(bases.length >= 1, `formes plurielles trouvées : ${bases.length}`);
    for (const base of bases) {
        for (const forme of PLURIELS) assert.equal(typeof valeurDe(ar, `${base}_${forme}`), 'string', `${base}_${forme} manque`);
    }
});

test("l'arabe est écrit, jamais recopié du français", () => {
    const francais = Object.fromEntries(feuilles(fr));
    for (const [chemin, texte] of feuilles(ar)) {
        assert.equal(typeof texte, 'string', `${chemin} n'est pas un texte`);
        assert.ok(texte.trim().length > 0, `${chemin} est vide`);
        assert.match(texte, ARABE, `${chemin} n'est pas en arabe`);
        assert.notEqual(texte, francais[chemin], `${chemin} recopie le français`);
    }
});

test('chaque clé employée par les écrans existe en français, en anglais et en arabe', () => {
    const employees = new Set(
        Object.values(sources)
            .flatMap((texte) => [...texte.matchAll(/'annuaire\.[A-Za-z0-9_.]+'/g)].map((trouve) => trouve[0].slice(1, -1)))
            .map((cle) => cle.replace(/^annuaire\./, ''))
    );
    // Bien plus que trente clés distinctes couvrent les trois écrans
    assert.ok(employees.size > 30, `clés trouvées : ${employees.size}`);
    for (const cle of employees) {
        assert.ok(existe(fr, cle), `${cle} manque au français`);
        assert.ok(existe(en, cle), `${cle} manque à l'anglais`);
        assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
    }
});

test('aucune propriété gauche ou droite dans les écrans', () => {
    // RI-41 : la mise en page se décrit en début et fin, jamais en gauche et droite
    const physique = /\b(?:marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight)\b|textAlign: '(?:left|right)'|(?:^|[\s,{])(?:left|right|ml|mr|pl|pr):\s/;
    for (const [nom, texte] of Object.entries(sources)) {
        const ligne = texte.split('\n').findIndex((l) => physique.test(l));
        assert.equal(ligne, -1, `${nom} ligne ${ligne + 1} : propriété gauche ou droite`);
    }
});

test('les textes libres gardent leur propre sens', () => {
    // RI-42 : un texte de l'autre sens est isolé par dir="auto"
    for (const nom of ['CarteAncien.jsx', 'MaFiche.jsx']) {
        assert.match(sources[nom], /dir[:=]\s*['"]auto['"]/, `${nom} n'isole pas ses textes`);
    }
});

test('aucun contenu reçu n’est interprété comme du HTML', () => {
    // Le nom de la propriété est reconstitué : le test ne doit pas lui-même la contenir telle quelle
    const interdite = ['dangerouslySet', 'InnerHTML'].join('');
    for (const [nom, texte] of Object.entries(sources)) {
        assert.ok(!texte.includes(interdite), `${nom} interprète du HTML`);
    }
    // Le lien externe s'ouvre sans transmettre la page d'origine ni suivre la référence
    assert.match(sources['CarteAncien.jsx'], /rel="noopener noreferrer nofollow"/);
});

test("l'arabe passe la page en droite à gauche, et reste hors du sélecteur", () => {
    assert.equal(directionDe('ar'), 'rtl');
    assert.equal(directionDe('fr'), 'ltr');
    assert.equal(directionDe('en'), 'ltr');
    assert.deepEqual(LANGUES_ECRITES, ['fr', 'en', 'ar']);
    assert.match(readFileSync(join(dossier, '../../i18n/index.js'), 'utf8'), /annuaire: annuaireFr/);
});
