/**
 * Contrôle n° 13 de la grille d'interface (RI-41, RI-42) pour les deux écrans de STA-03 : ils
 * tiennent en arabe, et la page s'écrit de droite à gauche. Le test lit les dictionnaires et les
 * sources plutôt que de rendre les écrans (le site n'a pas de DOM en test unitaire) : même
 * arborescence de clés dans les trois langues, un arabe réellement écrit, aucune propriété gauche
 * ou droite, et `dir="auto"` sur les textes saisis.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fr from '../../i18n/avisStage.fr.js';
import en from '../../i18n/avisStage.en.js';
import ar from '../../i18n/avisStage.ar.js';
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

test("l'anglais et le français portent les mêmes clés, et l'arabe les couvre toutes", () => {
    assert.deepEqual(cles(en), cles(fr), "l'anglais n'a pas les mêmes clés que le français");
    for (const cle of cles(fr)) assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
});

test("l'arabe donne les six formes du pluriel", () => {
    const bases = [...new Set(feuilles(ar).map(([chemin]) => chemin).filter((chemin) => chemin.endsWith('_one')).map((chemin) => chemin.slice(0, -'_one'.length)))];
    assert.ok(bases.length >= 5, `formes plurielles trouvées : ${bases.length}`);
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

test('chaque clé employée par les deux écrans existe en français, en anglais et en arabe', () => {
    // Les écrans écrivent `avisStage.…` ; les dictionnaires commencent à `avis` (ou `idees`)
    const employees = new Set(
        Object.values(sources)
            .flatMap((texte) => [...texte.matchAll(/'avisStage\.[A-Za-z0-9_.]+'/g)].map((trouve) => trouve[0].slice(1, -1)))
            .map((cle) => cle.replace(/^avisStage\./, ''))
    );
    // Deux écrans et neuf composants : bien plus que soixante clés distinctes
    assert.ok(employees.size > 60, `clés trouvées : ${employees.size}`);
    for (const cle of employees) {
        assert.ok(existe(fr, cle), `${cle} manque au français`);
        assert.ok(existe(en, cle), `${cle} manque à l'anglais`);
        assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
    }
});

test('aucune propriété gauche ou droite dans les deux écrans', () => {
    // RI-41 : la mise en page se décrit en début et fin, jamais en gauche et droite
    const physique = /\b(?:marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight)\b|textAlign: '(?:left|right)'|(?:^|[\s,{])(?:left|right|ml|mr|pl|pr):\s/;
    for (const [nom, texte] of Object.entries(sources)) {
        const ligne = texte.split('\n').findIndex((l) => physique.test(l));
        assert.equal(ligne, -1, `${nom} ligne ${ligne + 1} : propriété gauche ou droite`);
    }
});

test('les textes saisis et reçus restent dans leur propre sens', () => {
    // RI-42 : un texte de l'autre sens est isolé par dir="auto"
    for (const nom of ['CarteAvis.jsx', 'CarteIdee.jsx', 'DialogueAvis.jsx', 'DialogueIdee.jsx']) {
        assert.match(sources[nom], /dir="auto"/, `${nom} n'isole pas ses textes`);
    }
});

test("l'arabe passe la page en droite à gauche, et reste hors du sélecteur", () => {
    assert.equal(directionDe('ar'), 'rtl');
    assert.equal(directionDe('fr'), 'ltr');
    assert.equal(directionDe('en'), 'ltr');
    // L'arabe se force par la préférence pour la relecture RTL, il n'est pas proposé au choix
    assert.deepEqual(LANGUES_ECRITES, ['fr', 'en', 'ar']);
    assert.doesNotMatch(readFileSync(join(dossier, '../../i18n/index.js'), 'utf8'), /code: 'ar'/, "l'arabe est entré dans le sélecteur");
});
