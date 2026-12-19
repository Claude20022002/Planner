/**
 * Contrôles des écrans de Mon stage (STA-05) : trois dictionnaires, arabe réel, propriétés logiques,
 * clés employées, branchement i18n. Données fictives seulement.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fr from '../../i18n/monStage.fr.js';
import en from '../../i18n/monStage.en.js';
import ar from '../../i18n/monStage.ar.js';

const dossier = dirname(fileURLToPath(import.meta.url));
const ecrans = readdirSync(dossier).filter((nom) => /^(MonStage|DepotsStage|EchangesStage|DeclarationStage|SuiviResumeStage)\.jsx$/.test(nom)).sort();
const sources = Object.fromEntries(ecrans.map((nom) => [nom, readFileSync(join(dossier, nom), 'utf8')]));

const feuilles = (objet, prefixe = '') =>
    Object.entries(objet).flatMap(([cle, valeur]) => {
        const chemin = prefixe ? `${prefixe}.${cle}` : cle;
        return valeur && typeof valeur === 'object' && !Array.isArray(valeur) ? feuilles(valeur, chemin) : [[chemin, valeur]];
    });
const cles = (dictionnaire) => feuilles(dictionnaire).map(([chemin]) => chemin).sort();
const valeurDe = (dictionnaire, chemin) =>
    chemin.split('.').reduce((noeud, cle) => (noeud && typeof noeud === 'object' ? noeud[cle] : undefined), dictionnaire);
const existe = (dictionnaire, chemin) =>
    typeof valeurDe(dictionnaire, chemin) === 'string' ||
    ['_one', '_other'].some((suffixe) => typeof valeurDe(dictionnaire, `${chemin}${suffixe}`) === 'string');
const ARABE = /[\u0600-\u06FF]/;
const PLURIELS = ['zero', 'one', 'two', 'few', 'many', 'other'];

test("l'anglais et le français portent les mêmes clés, et l'arabe les couvre toutes", () => {
    assert.deepEqual(cles(en), cles(fr), "l'anglais n'a pas les mêmes clés que le français");
    for (const cle of cles(fr)) assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
});

test("l'arabe donne les six formes du pluriel", () => {
    for (const forme of PLURIELS) assert.equal(typeof valeurDe(ar, `messagesTotal_${forme}`), 'string', `messagesTotal_${forme} manque`);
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
            .flatMap((texte) => [...texte.matchAll(/'monStage\.[A-Za-z0-9_.]+'/g)].map((trouve) => trouve[0].slice(1, -1)))
            .map((cle) => cle.replace(/^monStage\./, ''))
    );
    assert.ok(employees.size > 20, `clés trouvées : ${employees.size}`);
    for (const cle of employees) {
        assert.ok(existe(fr, cle), `${cle} manque au français`);
        assert.ok(existe(en, cle), `${cle} manque à l'anglais`);
        assert.ok(existe(ar, cle), `${cle} manque à l'arabe`);
    }
});

test('aucune propriété gauche ou droite dans les écrans de Mon stage', () => {
    const physique = /\b(?:marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight)\b|textAlign: '(?:left|right)'|(?:^|[\s,{])(?:left|right|ml|mr|pl|pr):\s/;
    for (const [nom, texte] of Object.entries(sources)) {
        const ligne = texte.split('\n').findIndex((l) => physique.test(l));
        assert.equal(ligne, -1, `${nom} ligne ${ligne + 1} : propriété gauche ou droite`);
    }
});

test('les textes saisis et reçus restent dans leur propre sens', () => {
    assert.match(sources['DeclarationStage.jsx'], /dir="auto"/);
    assert.match(sources['EchangesStage.jsx'], /dir="auto"|dir: 'auto'/);
});

test('le site branche le français, l’anglais et l’arabe de Mon stage', () => {
    const index = readFileSync(join(dossier, '../../i18n/index.js'), 'utf8');
    assert.match(index, /monStage: monStageFr/);
    assert.match(index, /monStage: monStageEn/);
    assert.match(index, /monStage: monStageAr/);
});

test('le titre de la fiche Mon stage ne contient pas le bouton Fermer', () => {
    const source = sources['MonStage.jsx'];
    const titre = source.match(/<DialogTitle[\s\S]*?<\/DialogTitle>/);
    assert.ok(titre, 'DialogTitle introuvable');
    assert.doesNotMatch(titre[0], /IconButton/);
    assert.match(source, /<\/DialogTitle>\s*<IconButton/);
});
