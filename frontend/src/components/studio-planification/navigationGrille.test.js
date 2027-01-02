/**
 * Navigation au clavier de la grille du studio (EDT-09 E2) : haut et bas dans un jour, gauche et droite vers le
 * jour voisin le plus proche, sens inversé en arabe, bords sans voisin (défilement natif), début et fin de ligne.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionEntree, voisin } from './navigationGrille.js';
import { decisionDuDepot } from './glisser.js';

// Lundi : a (ligne 0), b et b2 (ligne 1, deux séances) ; mercredi : c (ligne 1) ; jeudi : d (ligne 3)
const el = (cle, colonne, ligne, rang = 0) => ({ cle, colonne, ligne, rang });
const grille = [el('a', 0, 0), el('b', 0, 1), el('b2', 0, 1, 1), el('c', 2, 1), el('d', 3, 3)];

test('haut et bas restent dans le jour et passent par chaque séance d’une case', () => {
  assert.equal(voisin(grille, 'a', 'ArrowDown'), 'b');
  assert.equal(voisin(grille, 'b', 'ArrowDown'), 'b2');
  assert.equal(voisin(grille, 'b2', 'ArrowUp'), 'b');
  assert.equal(voisin(grille, 'b2', 'ArrowDown'), null, 'bas du jour : défilement natif');
  assert.equal(voisin(grille, 'a', 'ArrowUp'), null);
});

test('gauche et droite sautent les jours vides et visent la ligne la plus proche', () => {
  assert.equal(voisin(grille, 'b', 'ArrowRight'), 'c', 'mardi sans séance est sauté');
  assert.equal(voisin(grille, 'a', 'ArrowRight'), 'c');
  assert.equal(voisin(grille, 'c', 'ArrowRight'), 'd');
  assert.equal(voisin(grille, 'c', 'ArrowLeft'), 'b', 'même ligne d’abord, premier rang');
  assert.equal(voisin(grille, 'd', 'ArrowRight'), null, 'dernier jour : défilement natif');
});

test('en arabe, droite et gauche s’inversent', () => {
  assert.equal(voisin(grille, 'b', 'ArrowLeft', { rtl: true }), 'c');
  assert.equal(voisin(grille, 'c', 'ArrowRight', { rtl: true }), 'b');
  assert.equal(voisin(grille, 'b', 'ArrowRight', { rtl: true }), null);
});

test('Début et Fin : la ligne ; avec Ctrl, toute la grille', () => {
  assert.equal(voisin(grille, 'c', 'Home'), 'b');
  assert.equal(voisin(grille, 'b', 'End'), 'c');
  assert.equal(voisin(grille, 'c', 'Home', { ctrl: true }), 'a');
  assert.equal(voisin(grille, 'a', 'End', { ctrl: true }), 'd');
  assert.equal(voisin(grille, 'a', 'Home', { ctrl: true }), null, 'déjà au début');
});

test('sans élément courant : le premier dans l’ordre de lecture ; autre touche : rien', () => {
  assert.equal(voisin(grille, 'inconnu', 'ArrowDown'), 'a');
  assert.equal(voisin([], 'a', 'ArrowDown'), null);
  assert.equal(voisin(grille, 'a', 'PageDown'), null);
});

test('les séances du modèle deviennent des éléments repérés par jour, bande et rang', async () => {
  const { elementsDe } = await import('./navigationGrille.js');
  const cases = new Map([
    ['2035-01-08|A', { seances: [{ id_affectation: 1 }, { id_affectation: 2 }] }],
    ['2035-01-10|B', { seances: [{ id_affectation: 3 }] }],
  ]);
  const modele = { colonnes: [{ date: '2035-01-08' }, { date: '2035-01-10' }], lignes: [{ cle: 'A' }, { cle: 'B' }], cases };
  assert.deepEqual(elementsDe(modele).map(({ cle, colonne, ligne, rang }) => [cle, colonne, ligne, rang]),
    [['s1', 0, 0, 0], ['s2', 0, 0, 1], ['s3', 1, 1, 0]]);
});

test('après le choix : une clé par case existante, et la case de la séance', async () => {
  const { cleDeLaCaseDe, elementsCasesDe } = await import('./navigationGrille.js');
  const cases = new Map([['2035-01-08|A', { date: '2035-01-08', ligne: 'A', seances: [{ id_affectation: 4 }] }]]);
  const modele = { colonnes: [{ date: '2035-01-08' }, { date: '2035-01-09' }], lignes: [{ cle: 'A' }], cases };
  assert.deepEqual(elementsCasesDe(modele).map((e) => e.cle), ['c2035-01-08|A']);
  assert.equal(cleDeLaCaseDe(modele, { id_affectation: 4 }), 'c2035-01-08|A');
  assert.equal(cleDeLaCaseDe(modele, { id_affectation: 5 }), null);
});

test('en liste (sous 700 px) : haut et bas suivent les jours l’un après l’autre, gauche et droite ne bougent pas', async () => {
  const { enListe } = await import('./navigationGrille.js');
  const liste = enListe(grille, 4);
  assert.equal(voisin(liste, 'b2', 'ArrowDown'), 'c', 'fin du lundi, puis le mercredi');
  assert.equal(voisin(liste, 'c', 'ArrowDown'), 'd');
  assert.equal(voisin(liste, 'c', 'ArrowUp'), 'b2');
  assert.equal(voisin(liste, 'd', 'ArrowDown'), null, 'bas de la liste : défilement natif');
  assert.equal(voisin(liste, 'c', 'ArrowRight'), null);
  assert.equal(voisin(liste, 'c', 'ArrowLeft', { rtl: true }), null);
  assert.equal(voisin(liste, 'd', 'Home', { ctrl: true }), 'a');
});

test('une case ne reçoit l’élément actif que s’il est le sien (la case ou l’une de ses séances)', async () => {
  const { cleActiveDans } = await import('./navigationGrille.js');
  const laCase = { date: '2035-01-08', ligne: 'b1', seances: [{ id_affectation: 7 }] };
  assert.equal(cleActiveDans('c2035-01-08|b1', laCase), 'c2035-01-08|b1');
  assert.equal(cleActiveDans('s7', laCase), 's7');
  assert.equal(cleActiveDans('s8', laCase), null);
  assert.equal(cleActiveDans('c2035-01-09|b1', laCase), null);
  assert.equal(cleActiveDans('s7', undefined), null, 'jour sans créneau');
});

test('Entrée choisit une séance ou dirige le dépôt selon le droit d’écriture', () => {
  const e = { key: 'Enter' };
  const seance = { id_affectation: 8 };
  const laCase = { date: '2035-01-08', ligne: 'b1' };
  assert.equal(actionEntree(e, { seance }, null, true), 'choisir');
  assert.equal(actionEntree(e, { laCase }, seance, true), 'deposer');
  assert.equal(actionEntree(e, { laCase }, seance, false), 'detail');
  assert.equal(actionEntree({ ...e, shiftKey: true }, { laCase }, seance, true), null);
  for (const [verdict, peutForcer, attendu] of [
    [{ verdict: 'possible' }, false, 'poser'],
    [{ verdict: 'impossible', violations: [{ bloquant: true, forceable: false }] }, true, 'refuser'],
    [{ verdict: 'impossible', violations: [{ bloquant: true, forceable: true }] }, true, 'forcer'],
  ]) {
    assert.equal(actionEntree(e, { laCase }, seance, true), 'deposer');
    assert.equal(decisionDuDepot({ ...verdict, peutForcer }).action, attendu);
  }
});
