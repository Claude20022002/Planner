/**
 * Diffusion en direct après coup (passationDirect.js, QJE-19 lot 1a) et ses textes dans les trois
 * langues. Lancés par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionsDirect, bonneReponseEnClair, estDirect, estTermine, pourcent } from './passationDirect.js';
import fr from '../i18n/studio.fr.js';
import en from '../i18n/studio.en.js';
import ar from '../i18n/studio.ar.js';

const direct = (statut, direct_etape) => ({ mode: 'direct', statut, direct_etape });

test('un quiz fait seul n’est pas un direct', () => {
  assert.equal(estDirect({ mode: 'rythme' }), false);
  assert.equal(estDirect(direct('ouverte', 'attente')), true);
});

test('partie en cours : on la reprend ou on la ferme, sans classement', () => {
  assert.equal(estTermine(direct('ouverte', 'question')), false);
  assert.deepEqual(actionsDirect(direct('ouverte', 'question')), { reprendre: true, code: true, fermer: true, rouvrir: false, classement: false });
});

test('partie finie : ni « Rouvrir », ni code, même si la diffusion a été rouverte', () => {
  for (const statut of ['fermee', 'ouverte']) {
    assert.equal(estTermine(direct(statut, 'termine')), true);
    assert.deepEqual(actionsDirect(direct(statut, 'termine')), { reprendre: false, code: false, fermer: statut === 'ouverte', rouvrir: false, classement: true });
  }
});

test('fermée en cours de route : terminée, mais on peut la rouvrir', () => {
  assert.equal(estTermine(direct('fermee', 'correction')), true);
  assert.equal(actionsDirect(direct('fermee', 'correction')).rouvrir, true);
});

test('réussite dans la langue de l’écran, rien si elle est inconnue', () => {
  assert.match(pourcent(37.5, 'fr'), /^37,5\s%$/u);
  assert.equal(pourcent(37.5, 'en'), '37.5%');
  assert.equal(pourcent(0, 'en'), '0%');
  assert.equal(pourcent(null, 'fr'), null);
});

test('bonne réponse en clair pour les questions sans barres', () => {
  assert.equal(bonneReponseEnClair({ question: { type: 'reponse_courte' }, bonne_reponse: ['DNS', 'Domain Name System'] }, 'fr'), 'DNS · Domain Name System');
  assert.equal(bonneReponseEnClair({ question: { type: 'ordre', elements: [{ id: 'e1', texte: 'SYN' }, { id: 'e2', texte: 'ACK' }] }, bonne_reponse: ['e1', 'e2'] }, 'fr'), 'SYN → ACK');
  assert.equal(bonneReponseEnClair({ question: { type: 'numerique' }, bonne_reponse: { valeur: 2.5, tolerance: 0.1, unite: 'ms' } }, 'fr'), '2,5 ± 0,1 ms');
  assert.equal(bonneReponseEnClair({ question: { type: 'vrai_faux' }, bonne_reponse: true }, 'fr'), null);
});

test('textes du direct : mêmes clés en français, anglais et arabe, aucun vide', () => {
  const cles = (o) => [...new Set(Object.keys(o).map((c) => c.replace(/_(zero|one|two|few|many|other)$/, '')))].sort();
  assert.deepEqual(cles(en.direct), cles(fr.direct));
  assert.deepEqual(cles(ar.direct), cles(fr.direct));
  for (const dico of [fr, en, ar]) assert.ok(Object.values(dico.direct).every((t) => t.trim().length > 0));
  // L'arabe a six formes de pluriel : une forme absente s'afficherait en français
  for (const cle of ['participants', 'sansReponse']) for (const forme of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(ar.direct[`${cle}_${forme}`], `${cle}_${forme}`);
});
