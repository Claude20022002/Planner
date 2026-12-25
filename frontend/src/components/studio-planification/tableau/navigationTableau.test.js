/**
 * Navigation au clavier du tableau du jour (EDT-09 P1, pas 4) : chaque touche, les bords, l'arabe, Ctrl avec Début et
 * Fin, positions et clés de case, case d'une séance, jours sautés d'une semaine à l'autre.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleDeCase, modeleTableau } from './modeleTableau.js';
import { caseDeLaSeance, cleALaPosition, jourVoisin, positionDe, voisinTableau } from './navigationTableau.js';
import { LUNDI, MARDI, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

const taille = { lignes: 4, colonnes: 3 };

test('flèches : ressource et créneau voisins ; rien au bord', () => {
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowUp'), { i: 0, j: 1 });
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowDown'), { i: 2, j: 1 });
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowRight'), { i: 1, j: 2 });
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowLeft'), { i: 1, j: 0 });
  assert.equal(voisinTableau(taille, { i: 0, j: 0 }, 'ArrowUp'), null);
  assert.equal(voisinTableau(taille, { i: 3, j: 2 }, 'ArrowDown'), null);
  assert.equal(voisinTableau(taille, { i: 3, j: 2 }, 'ArrowRight'), null);
  assert.equal(voisinTableau(taille, { i: 0, j: 0 }, 'Tab'), null);
});

test('en arabe, gauche et droite s’inversent ; haut et bas, non', () => {
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowLeft', { rtl: true }), { i: 1, j: 2 });
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowRight', { rtl: true }), { i: 1, j: 0 });
  assert.deepEqual(voisinTableau(taille, { i: 1, j: 1 }, 'ArrowDown', { rtl: true }), { i: 2, j: 1 });
});

test('Début et Fin : bout de la ligne ; avec Ctrl, bout du tableau ; rien si l’on y est', () => {
  assert.deepEqual(voisinTableau(taille, { i: 2, j: 1 }, 'Home'), { i: 2, j: 0 });
  assert.deepEqual(voisinTableau(taille, { i: 2, j: 1 }, 'End'), { i: 2, j: 2 });
  assert.deepEqual(voisinTableau(taille, { i: 2, j: 1 }, 'Home', { ctrl: true }), { i: 0, j: 0 });
  assert.deepEqual(voisinTableau(taille, { i: 2, j: 1 }, 'End', { ctrl: true }), { i: 3, j: 2 });
  assert.equal(voisinTableau(taille, { i: 2, j: 0 }, 'Home'), null);
  assert.equal(voisinTableau({ lignes: 0, colonnes: 3 }, { i: 0, j: 0 }, 'ArrowDown'), null);
});

test('positions et clés : aller-retour, et la case d’une séance', () => {
  const m = modeleTableau(jeuEssai(), libellesEssai(), { date: MARDI, regroupement: 'salles' });
  const cle = cleDeCase('salle:10', MARDI, '08:30-10:15');
  const position = positionDe(m, cle);
  assert.equal(cleALaPosition(m, position), cle);
  assert.equal(caseDeLaSeance(m, 100), cle);
  assert.equal(caseDeLaSeance(m, 999), null);
  assert.equal(positionDe(m, 'inconnue'), null);
  assert.equal(cleALaPosition(m, { i: 99, j: 0 }), null);
});

test('jours : seuls les jours qui ont un créneau, d’une semaine à l’autre', () => {
  const jeu = jeuEssai(); // créneaux le lundi et le mardi
  assert.equal(jourVoisin(jeu, LUNDI, 1), MARDI);
  assert.equal(jourVoisin(jeu, MARDI, 1), '2035-01-15', 'mercredi à dimanche sautés : le lundi suivant');
  assert.equal(jourVoisin(jeu, LUNDI, -1), '2035-01-02', 'le mardi de la semaine d’avant');
  assert.equal(jourVoisin({ creneaux: [] }, LUNDI, 1), null);
});
