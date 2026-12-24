/**
 * Message de la barre d'état du studio (EDT-09 E2) : le verdict de la case atteinte quand une séance est choisie,
 * « Vérification… » au-delà de 400 ms, sinon le résultat de la lecture ou son erreur, et rien pendant une lecture.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messageDeLaBarre } from './messagesStudio.js';

const t = (cle, v) => `${cle}${v ? JSON.stringify(v) : ''}`;
const caseAtteinte = { date: '2035-01-09', ligne: '08:30-10:15', heure_debut: '08:30', heure_fin: '10:15' };
const base = { lecture: { etat: 'pret', nombre: 3 }, semaine: '2035-01-08', choisie: null, caseAtteinte: null, verdicts: null, lent: false };

test('séance choisie et case atteinte : jour, heures et verdict de la case', () => {
  const verdicts = new Map([['2035-01-09|08:30-10:15', { verdict: 'impossible' }]]);
  const m = messageDeLaBarre(t, 'fr', { ...base, choisie: { id_affectation: 1 }, caseAtteinte, verdicts });
  assert.match(m, /^annonce\.case/);
  assert.match(m, /verdict\.impossible/);
  assert.match(m, /mardi 9 janvier/);
});

test('verdict pas encore là : « Vérification… » au-delà du seuil, sinon le résultat de la lecture', () => {
  assert.match(messageDeLaBarre(t, 'fr', { ...base, choisie: { id_affectation: 1 }, caseAtteinte, lent: true }), /verdict\.calcul/);
  assert.match(messageDeLaBarre(t, 'fr', { ...base, choisie: { id_affectation: 1 }, caseAtteinte }), /^annonce\.chargee/);
});

test('lecture : résultat, erreur dite, rien pendant le chargement', () => {
  assert.match(messageDeLaBarre(t, 'fr', base), /"nombre":3/);
  assert.equal(messageDeLaBarre(t, 'fr', { ...base, lecture: { etat: 'introuvable' } }), 'etats.introuvable');
  assert.equal(messageDeLaBarre(t, 'fr', { ...base, lecture: { etat: 'chargement' } }), '');
});
