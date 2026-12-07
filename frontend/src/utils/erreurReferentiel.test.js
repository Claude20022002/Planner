/**
 * Refus d'EDT-01 dans les écrans du référentiel. Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messageErreurReferentiel } from './erreurReferentiel.js';
import fr from '../i18n/referentiel.fr.js';
import en from '../i18n/referentiel.en.js';

const t = (cle) => `[${cle}]`;
const erreur = (data, message = 'Erreur 409') => Object.assign(new Error(message), { response: { data } });

test('les deux codes d’EDT-01 se disent dans la langue de l’écran', () => {
  assert.equal(messageErreurReferentiel(erreur({ code: 'STRUCTURE_DEJA_PLANIFIEE', message: 'Des séances…' }), t), '[gestion.structureDejaPlanifiee]');
  assert.equal(messageErreurReferentiel(erreur({ code: 'PLANNING_EN_COURS', message: 'Le planning…' }), t), '[gestion.planningEnCours]');
});

test('un autre refus garde le texte du serveur, comme avant', () => {
  assert.equal(messageErreurReferentiel(erreur({ message: 'Groupe utilisé', error: 'Ce groupe a encore 2 séances' }), t), 'Ce groupe a encore 2 séances');
  assert.equal(messageErreurReferentiel(erreur({ errors: [{ message: 'Nom requis' }] }), t), 'Nom requis');
  assert.equal(messageErreurReferentiel(new Error('Connexion perdue'), t), 'Connexion perdue');
});

test('les textes existent en français et en anglais, avec la règle et la solution', () => {
  for (const textes of [fr, en]) {
    assert.ok(textes.structureDejaPlanifiee.split('. ').length >= 3);
    assert.ok(textes.planningEnCours.length > 20);
  }
});
