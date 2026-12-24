/**
 * Résumé des indicateurs dans la barre d'état (A2) : sur les vrais textes français et arabes, après chaque pas.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messageDuPas, resumeIndicateurs, valeurPlacees } from './resumeIndicateurs.js';
import fr from '../../i18n/studioPlanification.fr.js';
import ar from '../../i18n/studioPlanification.ar.js';

// Un `t` réduit à l'interpolation de react-i18next, sur les textes réels d'une langue
const tDe = (textes) => (cle, vars = {}) => {
  const texte = cle.split('.').reduce((o, k) => o?.[k], textes);
  assert.equal(typeof texte, 'string', `clé absente : ${cle}`);
  return texte.replace(/{{(\w+)}}/g, (_, v) => String(vars[v]));
};
const chiffres = { seancesPlacees: { heures_placees: 408, heures_prevues: 420 }, conflits: 2, charge: { dans: 3, total: 4 }, changements: 1 };

test('après une pose, le pas puis le résumé, en français', () => {
  assert.equal(
    messageDuPas(tDe(fr), 'fr', 'pose', chiffres, 'groupe'),
    'La séance est dans les changements. Rien n’est enregistré avant « Appliquer ». Heures placées : 408 h sur 420 h. Conflits : 2.',
  );
});

test('annuler, refaire et retirer ont chacun leur phrase', () => {
  const t = tDe(fr);
  for (const pas of ['annule', 'refait', 'retire']) {
    const texte = messageDuPas(t, 'fr', pas, chiffres, 'enseignant');
    assert.ok(texte.startsWith(fr.glisser[pas]), pas);
    assert.ok(texte.endsWith('Conflits : 2.'), pas);
  }
});

test('en vue salle, seuls les conflits : les heures placées sont sans objet', () => {
  assert.equal(resumeIndicateurs(tDe(fr), 'fr', chiffres, 'salle'), 'Conflits : 2.');
  assert.equal(valeurPlacees(tDe(fr), 'fr', chiffres, 'salle'), 'Sans objet pour une salle');
});

test('en arabe, les mêmes chiffres', () => {
  const texte = messageDuPas(tDe(ar), 'ar', 'annule', chiffres, 'groupe');
  assert.ok(texte.startsWith(ar.glisser.annule));
  assert.ok(texte.includes(ar.indicateurs.placees));
});

test('sans heures prévues, les heures placées seules ; hors des pas, rien', () => {
  const sansPrevu = { ...chiffres, seancesPlacees: { heures_placees: 12.5, heures_prevues: null } };
  assert.equal(valeurPlacees(tDe(fr), 'fr', sansPrevu, 'groupe'), '12,5 h');
  assert.equal(messageDuPas(tDe(fr), 'fr', 'autre', chiffres, 'groupe'), '');
  assert.equal(resumeIndicateurs(tDe(fr), 'fr', null, 'groupe'), '');
});

// Correctif du 24 déc. (capture du chef) : avec 0 heure prévue, l'écran disait « 3 h sur 0 h »
test('aucune heure prévue : le texte le dit, sans « sur 0 h »', () => {
  const aucunPrevu = { ...chiffres, conflits: 0, seancesPlacees: { heures_placees: 3, heures_prevues: 0 } };
  assert.equal(valeurPlacees(tDe(fr), 'fr', aucunPrevu, 'groupe'), '3 h, aucune heure prévue');
  assert.equal(resumeIndicateurs(tDe(fr), 'fr', aucunPrevu, 'groupe'), 'Heures placées : 3 h, aucune heure prévue. Conflits : 0.');
  assert.ok(!valeurPlacees(tDe(ar), 'ar', aucunPrevu, 'groupe').includes('من 0'));
});
