/**
 * Indicateurs du studio (EDT-09 E3b) : heures placées, conflits, charge, changements du lot.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculerIndicateurs, changementsNonPublies, conflits, enseignantsDansLeurCharge, placeesSansObjet, seancesPlacees,
} from './indicateurs.js';
import { ajouterCarte, carteDepuisPose, lotVide } from './lotStudio.js';

const seance = (id, extra = {}) => ({
  id_affectation: id, date_seance: '2035-01-08', id_creneau: 1, heure_debut: '08:30', heure_fin: '10:15',
  id_salle: 3, id_groupe: 2, id_user_enseignant: 7, id_cours: 5, statut: 'planifie', maj: '2035-01-01T10:00:00.000Z',
  ...extra,
});

const jeu = () => ({
  semaine: { lundi: '2035-01-08', dimanche: '2035-01-14' }, aujourdhui: '2035-01-01', horaires: {}, occupations: [],
  creneaux: [
    { id_creneau: 1, jour_semaine: 'lundi', heure_debut: '08:30', heure_fin: '10:15', regime: 'initiale' },
    { id_creneau: 2, jour_semaine: 'lundi', heure_debut: '10:30', heure_fin: '12:15', regime: 'initiale' },
  ],
  groupes: [{ id_groupe: 2, id_groupe_parent: null, id_filiere: 1, regime: 'initiale', effectif: 20 }],
  enseignements: [], cours: [{ id_cours: 5, id_filiere: 1 }], declarations: [],
  salles: [{
    id_salle: 3, id_campus: 1, disponible: true, capacite: 40, capacite_max: null, marge_places: null,
    type_salle: 'Salle de cours', equipements: [],
  }],
  enseignants: [{ id_user: 7, statut: 'permanent', plafond: 20 }, { id_user: 8, statut: 'permanent', plafond: 20 }],
  trajets: { paires: {}, defaut: 0 }, maxHeures: { groupe: 12, enseignant: 6 }, evenements: [], plages: {}, marges: {},
  seances: [seance(10), seance(11, { id_creneau: 2, heure_debut: '10:30', heure_fin: '12:15', id_user_enseignant: 8 })],
});

test('heures placées : durée des séances sans bloquant, sur heures_prevues', () => {
  const r = seancesPlacees(jeu(), lotVide(), { heures_prevues: 420 });
  assert.equal(r.pret, true);
  assert.equal(r.heures_placees, 3.5);
  assert.equal(r.heures_prevues, 420);
});

test('vue salle : les heures prévues n’ont pas d’objet', () => {
  assert.equal(placeesSansObjet('salle'), true);
  assert.equal(placeesSansObjet('groupe'), false);
  assert.equal(placeesSansObjet('enseignant'), false);
});

test('heures placées : une séance avec bloquant ne compte pas', () => {
  const g = jeu();
  const lot = ajouterCarte(lotVide(), carteDepuisPose(g.seances[0], { id_creneau: 2 }));
  const r = seancesPlacees(g, lot, { heures_prevues: 420 });
  assert.ok(r.heures_placees < 3.5);
});

test('conflits : le vrai évaluateur compte la séance posée sur l’autre', () => {
  const g = jeu();
  assert.equal(conflits(g, lotVide()), 0);
  const lot = ajouterCarte(lotVide(), carteDepuisPose(g.seances[0], { id_creneau: 2 }));
  assert.ok(conflits(g, lot) >= 1);
});

test('enseignants dans leur charge : plafond de semaine et de jour', () => {
  const g = jeu();
  const r = enseignantsDansLeurCharge(g, lotVide(), {
    plafonds: [
      { id_user_enseignant: 7, heures_semaine: 20, heures_jour: 6 },
      { id_user_enseignant: 8, heures_semaine: 20, heures_jour: 6 },
    ],
  });
  assert.equal(r.total, 2);
  assert.equal(r.dans, 2);
  const serre = enseignantsDansLeurCharge(g, lotVide(), {
    plafonds: [
      { id_user_enseignant: 7, heures_semaine: 1, heures_jour: 6 },
      { id_user_enseignant: 8, heures_semaine: 20, heures_jour: 6 },
    ],
  });
  assert.equal(serre.dans, 1);
});

test('changements non publiés : cartes du lot seulement', () => {
  const g = jeu();
  assert.equal(changementsNonPublies(g, lotVide()), 0);
  const lot = ajouterCarte(lotVide(), carteDepuisPose(g.seances[0], { id_creneau: 2 }));
  assert.equal(changementsNonPublies(g, lot), 1);
  const tous = calculerIndicateurs(g, lot, { heures_prevues: 10, plafonds: [] });
  assert.equal(tous.changements, 1);
  assert.equal(tous.seancesPlacees.pret, true);
  assert.equal(tous.seancesPlacees.heures_prevues, 10);
});
