/**
 * Garde-fou des imports sous Windows, qui ignore la casse des noms de fichiers. Si un dossier
 * contient `FicheEnseignant.jsx` et `ficheEnseignant.js`, l'import `./FicheEnseignant` y désigne
 * les deux : Vite essaie `.js` avant `.jsx` et prend le mauvais fichier. Linux, donc la CI, ne voit
 * rien. Le test compare les noms en minuscules : il échoue sur tous les systèmes. Correction :
 * écrire l'extension dans l'import. Il lit le site, l'application mobile et le code partagé.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const DOSSIERS = ['frontend/src', 'frontend/tests', 'mobile/src', 'shared'];
const CODE = /\.(jsx?|mjs|cjs|tsx?)$/;
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*|\bmock\s*\(\s*)(['"])(\.{1,2}\/[^'"]+)\1/g;

/** Les chemins relatifs, sans extension de code, qu'un fichier importe. */
const importsSansExtension = (source) =>
    [...source.matchAll(IMPORT)].map((trouve) => trouve[2]).filter((chemin) => !CODE.test(chemin));

/** Les fichiers de code qu'un nom importé désigne quand la casse ne compte pas. */
const candidats = (nom, fichiers) =>
    fichiers.filter((fichier) => CODE.test(fichier) && fichier.replace(CODE, '').toLowerCase() === nom.toLowerCase());

/** Vrai si deux candidats ne diffèrent que par la casse (`a.js` et `a.jsx` n'en font pas partie). */
const ambigu = (noms) => new Set(noms.map((nom) => nom.replace(CODE, ''))).size > 1;

const fichiersDe = (dossier) =>
    readdirSync(dossier, { withFileTypes: true, recursive: true })
        .filter((entree) => entree.isFile() && CODE.test(entree.name))
        .map((entree) => join(entree.parentPath, entree.name))
        .filter((chemin) => !chemin.includes('node_modules'));

test('la règle : ambigu sans extension, jamais avec, et seulement si la casse sépare deux fichiers', () => {
    const source = "import A from './Fiche';\nimport { b } from './Fiche.jsx';\nconst c = import('../x/Page');\nimport 'react';";
    assert.deepEqual(importsSansExtension(source), ['./Fiche', '../x/Page']);
    assert.equal(ambigu(candidats('Fiche', ['Fiche.jsx', 'fiche.js', 'fiche.css'])), true);
    assert.equal(ambigu(candidats('fiche', ['Fiche.jsx', 'fiche.js'])), true);
    assert.equal(ambigu(candidats('Fiche', ['Fiche.jsx', 'fiche.test.js', 'Fiches.js'])), false);
    assert.equal(ambigu(candidats('Fiche', ['Fiche.jsx', 'Fiche.js'])), false);
});

test("aucun import sans extension ne désigne deux fichiers qui ne diffèrent que par la casse", () => {
    const fichiers = DOSSIERS.flatMap((dossier) => fichiersDe(join(RACINE, dossier)));
    assert.ok(fichiers.length > 1000, `seulement ${fichiers.length} fichiers lus : un dossier a changé de place`);

    const parDossier = new Map();
    for (const chemin of fichiers) {
        parDossier.set(dirname(chemin), [...(parDossier.get(dirname(chemin)) ?? []), basename(chemin)]);
    }
    const fautes = fichiers.flatMap((chemin) =>
        importsSansExtension(readFileSync(chemin, 'utf8')).flatMap((importe) => {
            const cible = join(dirname(chemin), importe);
            const trouves = candidats(basename(cible), parDossier.get(dirname(cible)) ?? []);
            return ambigu(trouves) ? [`${relative(RACINE, chemin)} : '${importe}' désigne ${trouves.join(' et ')}`] : [];
        }),
    );
    assert.deepEqual(fautes, [], "Écrire l'extension (.js ou .jsx) dans ces imports.");
});
