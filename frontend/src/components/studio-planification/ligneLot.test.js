/**
 * Ligne « Avant » et « Après » d'une carte du volet Changements (correctif du 24 déc., capture du chef) :
 * le jour et les heures lisibles, la salle seulement si elle change, jamais l'identifiant du créneau.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decrireLigne } from './ligneLot.js';
import fr from '../../i18n/studioPlanification.fr.js';
import ar from '../../i18n/studioPlanification.ar.js';

// Un `t` réduit à l'interpolation de react-i18next, sur les textes réels d'une langue
const tDe = (textes) => (cle, vars = {}) => {
  const texte = cle.split('.').reduce((o, k) => o?.[k], textes);
  assert.equal(typeof texte, 'string', `clé absente : ${cle}`);
  return texte.replace(/{{(\w+)}}/g, (_, v) => String(vars[v]));
};
const jeu = {
  creneaux: [{ id_creneau: 41, heure_debut: '09:00', heure_fin: '10:30' }, { id_creneau: 42, heure_debut: '10:45', heure_fin: '12:15' }],
  horaires: { '42|2027-01-19': { heure_debut: '11:00', heure_fin: '12:30' } },
};
const libelles = { salles: { 3: { nom: 'B12' }, 5: { nom: 'B14' } } };
const avant = { date_seance: '2027-01-18', id_creneau: 41, id_salle: 3 };
const decrire = (etat, autre, textes = fr, langue = 'fr') => decrireLigne({ etat, autre, jeu, libelles, langue, t: tDe(textes) });

test('le jour et les heures, sans la date ISO ni le numéro du créneau', () => {
  const ligne = decrire(avant, { ...avant, date_seance: '2027-01-19' });
  assert.equal(ligne, 'lundi 18 janvier, de 09:00 à 10:30');
  assert.ok(!/41|2027-01-18|créneau/.test(ligne), ligne);
});

test('les heures du jour priment sur celles du créneau', () => {
  assert.equal(decrire({ ...avant, date_seance: '2027-01-19', id_creneau: 42 }, avant), 'mardi 19 janvier, de 11:00 à 12:30');
});

test('la salle ne s’ajoute que si elle change, sur les deux lignes', () => {
  const apres = { ...avant, id_salle: 5 };
  assert.equal(decrire(avant, apres), 'lundi 18 janvier, de 09:00 à 10:30, B12');
  assert.equal(decrire(apres, avant), 'lundi 18 janvier, de 09:00 à 10:30, B14');
  assert.equal(decrire({ ...avant, id_salle: null }, avant), 'lundi 18 janvier, de 09:00 à 10:30, sans salle');
  assert.equal(decrire({ ...avant, id_salle: undefined }, { ...avant, id_salle: null }), 'lundi 18 janvier, de 09:00 à 10:30');
});

test('un horaire inconnu laisse le jour seul, jamais l’identifiant', () => {
  assert.equal(decrire({ ...avant, id_creneau: 99 }, avant), 'lundi 18 janvier');
});

test('une salle sans nom dans les libellés ne se dit pas « sans salle »', () => {
  assert.equal(decrire({ ...avant, id_salle: 8 }, avant), 'lundi 18 janvier, de 09:00 à 10:30');
});

test('en arabe, ni l’identifiant ni la date ISO', () => {
  const ligne = decrire(avant, { ...avant, id_salle: 5 }, ar, 'ar');
  assert.ok(!/\b41\b|2027-01-18/.test(ligne), ligne);
  assert.ok(ligne.includes('B12'));
});
