/**
 * Retour après connexion (utils/redirection.js) : seulement vers les chemins prévus, jamais vers
 * un autre site. Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cheminSuivantSur } from './redirection.js';

test('QR scannés avec l\'appareil photo : appel, quiz du Studio, session de jeu', () => {
  assert.equal(cheminSuivantSur('/presence?c=12.34.abc'), '/presence?c=12.34.abc');
  assert.equal(cheminSuivantSur('/quiz/code/ABC234'), '/quiz/code/ABC234');
  assert.equal(cheminSuivantSur('/jeux/session/ABC234'), '/jeux/session/ABC234');
});

test('autres chemins et redirections ouvertes refusés', () => {
  assert.equal(cheminSuivantSur('/jeux/session/ABC234/../admin'), null);
  assert.equal(cheminSuivantSur('/jeux/sessions/12'), null);
  assert.equal(cheminSuivantSur('//exemple.com/jeux/session/ABC234'), null);
  assert.equal(cheminSuivantSur('https://exemple.com'), null);
  assert.equal(cheminSuivantSur(null), null);
});

test('une alerte de document revient uniquement au détail numérique interne', () => {
  assert.equal(cheminSuivantSur('/demandes/42'), '/demandes/42');
  assert.equal(cheminSuivantSur('/demandes/abc'), null);
  assert.equal(cheminSuivantSur('/demandes/42?next=/admin'), null);
  assert.equal(cheminSuivantSur('//exemple.org'), null);
});

test('la page d’impression revient après la connexion', () => {
  assert.equal(cheminSuivantSur('/documents/17/imprimer'), '/documents/17/imprimer');
  assert.equal(cheminSuivantSur('/documents/abc/imprimer'), null);
  assert.equal(cheminSuivantSur('/documents/17/imprimer?next=/admin'), null);
});
