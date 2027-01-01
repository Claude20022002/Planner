// Le descriptif d'un support (COU-21, avenant 1) : les champs de « Modifier », et le corps envoyé.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import en from '../../i18n/en.js';
import fr from '../../i18n/fr.js';
import { champsSupport, corpsSupport, MAX_DESCRIPTIF } from './champsSupport.js';

const t = (cle) => cle;

test('le titre reste obligatoire ; le descriptif est facultatif, sur plusieurs lignes, et part vide s’il n’existe pas', () => {
  const [titre, descriptif] = champsSupport(t, { titre: 'Chapitre 1', description: null });
  assert.equal(titre.valeur, 'Chapitre 1');
  assert.equal(titre.requis, true);
  assert.deepEqual([descriptif.valeur, Boolean(descriptif.requis), descriptif.multiligne, descriptif.max], ['', false, true, MAX_DESCRIPTIF]);
});

test('le corps n’a que ses deux champs ; un descriptif vidé part à null', () => {
  assert.deepEqual(corpsSupport({ titre: ' Chapitre 1 ', description: ' À lire. ', visible: true }), { titre: 'Chapitre 1', description: 'À lire.' });
  assert.deepEqual(corpsSupport({ titre: 'Chapitre 1', description: '  ' }), { titre: 'Chapitre 1', description: null });
});

test('les textes existent en français et en anglais', () => {
  for (const langue of [fr, en]) for (const cle of ['modifierSupport', 'descriptif', 'descriptifAide']) assert.ok(langue.espaceCours[cle], cle);
});
