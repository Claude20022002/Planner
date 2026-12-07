// Contrôle la présence de chaque texte COU-04 dans les trois langues et du paramètre de compteur.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fr from '../../i18n/questionsClasse.fr.js';
import en from '../../i18n/questionsClasse.en.js';
import ar from '../../i18n/questionsClasse.ar.js';

test('COU-04 traduit les mêmes messages et paramètres en français, anglais et arabe', () => {
  const cles = Object.keys(fr).sort();
  const parametres = (texte) => [...texte.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();
  for (const dictionnaire of [en, ar]) {
    assert.deepEqual(Object.keys(dictionnaire).sort(), cles);
    for (const cle of cles) {
      assert.ok(dictionnaire[cle].trim(), cle);
      assert.deepEqual(parametres(dictionnaire[cle]), parametres(fr[cle]), cle);
    }
  }
});
