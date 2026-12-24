/**
 * Le clic qui suit un glisser est avalé, et lui seul : ni un deuxième clic, ni un clic venu après le tour suivant.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avalerClicApresGeste } from './clicApresGeste.js';

const clic = (cible) => {
  const ev = new Event('click', { cancelable: true });
  cible.dispatchEvent(ev);
  return ev.defaultPrevented;
};
// Planificateur gardé sous la main : le « tour suivant » vient quand le test le décide
const tourManuel = () => { let f = null; return { planifier: (g) => { f = g; }, passer: () => f?.() }; };

test('le clic qui suit le lâcher est avalé, le suivant passe', () => {
  const cible = new EventTarget();
  const tour = tourManuel();
  avalerClicApresGeste(cible, tour.planifier);
  assert.equal(clic(cible), true);
  assert.equal(clic(cible), false);
});

test('sans clic au lâcher (pointercancel), rien n\'est avalé après le tour suivant', () => {
  const cible = new EventTarget();
  const tour = tourManuel();
  avalerClicApresGeste(cible, tour.planifier);
  tour.passer();
  assert.equal(clic(cible), false);
});

test('sans cible, rien ne casse', () => {
  assert.equal(typeof avalerClicApresGeste(null), 'function');
});
