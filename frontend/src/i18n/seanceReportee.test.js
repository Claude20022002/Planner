/**
 * Un cours se reporte, il ne s'annule pas (chef, 26 déc.) : aucun texte du site ne dit une séance
 * « annulée ». La valeur `annule` reste en base ; seul le mot change. Une réservation, une épreuve
 * ou une décision, elles, s'annulent toujours.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from './fr.js';
import en from './en.js';
import studioFr from './studioPlanification.fr.js';
import studioEn from './studioPlanification.en.js';

const textes = (o, chemin = '') => Object.entries(o).flatMap(([k, v]) =>
  (v && typeof v === 'object' ? textes(v, `${chemin}${k}.`) : [[`${chemin}${k}`, String(v)]]));

test('« Reportée » dans le tableau du jour, l\'emploi du temps et la liste des séances', () => {
  for (const [langue, mot] of [[fr, 'Reportée'], [en, 'Rescheduled']]) {
    for (const statut of ['annule', 'a_reprogrammer']) {
      assert.equal(langue.status[statut], mot);
      assert.equal(langue.mesSeances.statuts[statut], mot);
    }
    assert.ok(langue.board.postponedNote);
  }
});

test('le studio distingue la date à venir de la date fixée', () => {
  for (const langue of [studioFr, studioEn]) {
    assert.notEqual(langue.seance.statut.annule, langue.seance.statut.reporte);
  }
  assert.equal(studioFr.seance.statut.annule, 'Reportée, date à venir');
});

test('aucune phrase ne dit une séance ou un cours « annulé »', () => {
  const interdits = [
    [/\b(séances?|cours)\b[^.']*\bannul/i, [fr, studioFr]],
    [/\b(sessions?|class(es)?)\b[^.']*\bcancel/i, [en, studioEn]],
  ];
  for (const [interdit, dictionnaires] of interdits) {
    const trouves = dictionnaires.flatMap((d) => textes(d)).filter(([, texte]) => interdit.test(texte));
    assert.deepEqual(trouves, []);
  }
});
