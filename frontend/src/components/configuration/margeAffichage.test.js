/** Défauts du barème et phrase de succès (MOT-14). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLE_PCT, activeAffichee, carteAffichee, caseRequise, defautPct, defautPlaces, succesSeance } from './margeAffichage.js';

const TYPES = ['Amphithéâtre', 'Salle de cours', 'Salle TD', 'Labo informatique', 'Salle de réunion'];

test('les défauts : cours et TD à 10 % et 5 places, amphi à 10 % sans places, le reste à 0', () => {
    assert.equal(defautPct('Salle de cours'), 10);
    assert.equal(defautPlaces('Salle TD'), 5);
    assert.equal(defautPct('Amphithéâtre'), 10);
    assert.equal(defautPlaces('Amphithéâtre'), null);
    assert.equal(defautPct('Labo informatique'), 0);
    assert.equal(defautPlaces('Salle de réunion'), 0);
    assert.equal(defautPct('Atelier'), 0);
});

test('rien n’est posé : l’écran préremplit ; un barème déjà là ne reçoit pas le défaut du cours', () => {
    const vide = { reglages: {} };
    assert.equal(carteAffichee(CLE_PCT, TYPES, vide, {}, defautPct)['Labo informatique'], 0);
    assert.equal(carteAffichee(CLE_PCT, TYPES, vide, {}, defautPct)['Salle de cours'], 10);
    const pose = carteAffichee(CLE_PCT, TYPES, vide, { 'Salle de cours': 10 }, defautPct);
    assert.equal(pose['Labo informatique'], 0);
    assert.equal(pose['Salle de cours'], 10);
});

test('la case n’apparaît qu’au passage à actif', () => {
    assert.equal(caseRequise(true, false), true);
    assert.equal(caseRequise(true, true), false);
    assert.equal(caseRequise(false, false), false);
    assert.equal(activeAffichee({ reglages: {} }, false), false);
});

test('le succès reprend la phrase du serveur, pas seulement le compte', () => {
    const phrase = 'N-101 : 2 places de trop (5 %).';
    assert.equal(succesSeance('Séance planifiée avec succès', [{ bloquant: false, message: phrase }]), `Séance planifiée avec succès · ${phrase}`);
    assert.equal(succesSeance('Séance planifiée avec succès', []), 'Séance planifiée avec succès');
});
