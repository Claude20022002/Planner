/**
 * Contrôles des écrans de STA-02 (conventions de stage), sur le modèle des écrans de STA-03 : trois
 * dictionnaires à la même arborescence, un arabe réellement écrit avec ses six pluriels, aucune
 * propriété physique (RI-41), `dir="auto"` sur les textes libres (RI-42), et toutes les clés
 * employées définies. Les parents dynamiques (`statut`, `erreurs`, `champs`) sont vérifiés à part,
 * puisque les écrans les composent par gabarit.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fr from '../../i18n/conventions.fr.js';
import en from '../../i18n/conventions.en.js';
import ar from '../../i18n/conventions.ar.js';
import { STATUTS_CONVENTION } from '../../../../shared/conventionsStage.js';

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
// Motifs rendus par la règle partagée, plus les codes d'erreur du service
const MOTIFS = ['entreprise', 'ville', 'poste', 'missions', 'dates', 'tuteur', 'tuteur_email', 'tuteur_telephone'];
const CODES = ['CONVENTION_INVALIDE', 'CONVENTION_SIGNEE', 'CONVENTION_DEPOSEE', 'CONVENTION_NON_DEPOSEE', 'MOTIF_REQUIS', 'defaut'];

test("l'anglais et le français portent les mêmes clés, et l'arabe les couvre toutes", () => {
    assert.deepEqual(cles(en), cles(fr), "l'anglais n'a pas les mêmes clés que le français");
    for (const cle of cles(fr)) assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
});

test("l'arabe donne les six formes du pluriel", () => {
    const bases = [...new Set(feuilles(ar).map(([chemin]) => chemin).filter((chemin) => chemin.endsWith('_one')).map((chemin) => chemin.slice(0, -'_one'.length)))];
    assert.ok(bases.length >= 2, `formes plurielles trouvées : ${bases.length}`);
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
    // Les écrans écrivent `conventions.…` ; les dictionnaires commencent à `liste`
    const employees = new Set(
        Object.values(sources)
            .flatMap((texte) => [...texte.matchAll(/'conventions\.[A-Za-z0-9_.]+'/g)].map((trouve) => trouve[0].slice(1, -1)))
            .map((cle) => cle.replace(/^conventions\./, ''))
    );
    // Trois écrans : bien plus que quarante clés distinctes
    assert.ok(employees.size > 40, `clés trouvées : ${employees.size}`);
    for (const cle of employees) {
        assert.ok(existe(fr, cle), `${cle} manque au français`);
        assert.ok(existe(en, cle), `${cle} manque à l'anglais`);
        assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
    }
});

test('les quatre statuts, les huit motifs et les six codes sont écrits dans les trois langues', () => {
    for (const statut of STATUTS_CONVENTION) {
        for (const [langue, dictionnaire] of Object.entries({ fr, en, ar })) {
            assert.equal(typeof valeurDe(dictionnaire, `statut.${statut}`), 'string', `statut.${statut} manque en ${langue}`);
        }
    }
    for (const motif of MOTIFS) {
        for (const [langue, dictionnaire] of Object.entries({ fr, en, ar })) {
            assert.equal(typeof valeurDe(dictionnaire, `champs.${motif}`), 'string', `champs.${motif} manque en ${langue}`);
        }
    }
    for (const code of CODES) {
        for (const [langue, dictionnaire] of Object.entries({ fr, en, ar })) {
            assert.equal(typeof valeurDe(dictionnaire, `erreurs.${code}`), 'string', `erreurs.${code} manque en ${langue}`);
        }
    }
});

test('aucune propriété gauche ou droite dans les trois écrans', () => {
    // RI-41 : la mise en page se décrit en début et fin, jamais en gauche et droite
    const physique = /\b(?:marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight)\b|textAlign: '(?:left|right)'|(?:^|[\s,{])(?:left|right|ml|mr|pl|pr):\s/;
    for (const [nom, texte] of Object.entries(sources)) {
        const ligne = texte.split('\n').findIndex((l) => physique.test(l));
        assert.equal(ligne, -1, `${nom} ligne ${ligne + 1} : propriété gauche ou droite`);
    }
});

test('les textes saisis et reçus restent dans leur propre sens', () => {
    // RI-42 : un texte de l'autre sens est isolé par dir="auto" (ou dir: 'auto' dans un champ)
    for (const nom of ['CarteConvention.jsx', 'DialogueRefus.jsx', 'FormulaireConvention.jsx']) {
        assert.match(sources[nom], /dir="auto"|dir: 'auto'/, `${nom} n'isole pas ses textes`);
    }
});

test('le site branche le français, l’anglais et l’arabe des conventions', () => {
    const index = readFileSync(join(dossier, '../../i18n/index.js'), 'utf8');
    assert.match(index, /conventions: conventionsFr/, 'français non branché');
    assert.match(index, /conventions: conventionsEn/, 'anglais non branché');
    assert.match(index, /conventions: conventionsAr/, 'arabe non branché');
});

test('la liste du référent a son état vide, et sa carte n’offre que Mon stage', () => {
    assert.match(sources['Conventions.jsx'], /aucunAssigne/);
    assert.match(sources['Conventions.jsx'], /role_vue === 'referent'/);
    assert.match(sources['CarteConvention.jsx'], /role_vue === 'referent'/);
    assert.equal(typeof fr.liste.aucunAssigne, 'string');
    assert.equal(typeof en.liste.aucunAssigne, 'string');
    assert.equal(typeof ar.liste.aucunAssigne, 'string');
});
