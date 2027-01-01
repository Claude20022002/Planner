/** Nature du travail d'un devoir (COU-19) : le sélecteur et le contrôle avant l'envoi suivent la table du serveur ; textes des trois langues. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import ar from '../../i18n/natureDevoir.ar.js';
import en from '../../i18n/natureDevoir.en.js';
import fr from '../../i18n/natureDevoir.fr.js';
import { NATURES, natureLue, TYPES_PAR_NATURE } from '../../../../shared/devoirs/natures.js';
import { acceptes, avisFichier, typeMimeDevoir } from './phrases.js';

// Le tableau du plan, écrit en clair
const PHOTOS = ['png', 'jpg', 'jpeg', 'webp'];
const ACCEPTES = { rapport: ['pdf', 'docx'], presentation: ['pdf', 'pptx'], manuscrit: ['pdf', ...PHOTOS], autre: ['pdf', 'docx', 'pptx', ...PHOTOS] };
const EXTENSIONS = ['pdf', 'docx', 'pptx', 'doc', 'ppt', ...PHOTOS];
const avis = (extension, nature) => avisFichier({ name: `copie.${extension}`, size: 100 }, true, nature);

test('chaque nature propose et accepte ses formats, et refuse tous les autres', () => {
  assert.deepEqual(Object.keys(ACCEPTES).sort(), [...NATURES].sort());
  for (const nature of NATURES) {
    assert.deepEqual(acceptes(true, nature).split(',').sort(), ACCEPTES[nature].map((e) => `.${e}`).sort(), nature);
    for (const extension of EXTENSIONS) {
      assert.equal(avis(extension, nature) === null, ACCEPTES[nature].includes(extension), `${nature} ${extension}`);
      assert.equal(TYPES_PAR_NATURE[nature].includes(typeMimeDevoir({ name: `copie.${extension}` })), ACCEPTES[nature].includes(extension), `${nature} ${extension}, serveur`);
    }
  }
});

test('sans nature, ou avec une nature inconnue, la copie suit les règles d’avant', () => {
  for (const recue of [null, undefined, 'autre', 'maquette']) {
    const nature = natureLue(recue);
    assert.equal(nature, null);
    assert.equal(acceptes(true, nature), acceptes(true));
    assert.equal(avis('pptx', nature), null);
    assert.equal(avis('doc', nature), 'ancienFormat');
  }
});

test('l’énoncé du professeur garde tous ses formats', () => {
  assert.deepEqual(acceptes(false).split(',').sort(), EXTENSIONS.map((e) => `.${e}`).sort());
});

test('mêmes textes dans les trois langues, un nom et des formats par nature', () => {
  const cles = (o) => Object.entries(o).flatMap(([c, v]) => (typeof v === 'string' ? [c] : Object.keys(v).map((s) => `${c}.${s}`))).sort();
  const variables = (texte) => (texte.match(/\{\{\w+\}\}/g) ?? []).sort();
  for (const langue of [en, ar]) {
    assert.deepEqual(cles(langue), cles(fr));
    for (const cle of cles(fr).filter((c) => !c.includes('.'))) assert.deepEqual(variables(langue[cle]), variables(fr[cle]), cle);
  }
  for (const nature of NATURES) assert.ok(fr.natures[nature] && fr.formats[nature], nature);
});
