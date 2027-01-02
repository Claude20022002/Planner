/** Vérifie le tri des propositions sur le jeu et sur les changements en attente. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { choixDeCreneaux, choixDeSalles, trierCreneaux } from './choixDeplacer.js';
import { ajouterCarte, appliquerAuJeu, carteDepuisPose, lotVide } from './lotStudio.js';
import { modeleGrille } from './modeleGrille.js';
import { indexerJeu } from './verdictsGrille.js';

const lundi = '2035-01-08';
const seance = (id, salle, groupe, enseignant) => ({
  id_affectation: id, id_groupe: groupe, id_user_enseignant: enseignant, id_salle: salle, id_cours: 1,
  date_seance: lundi, id_creneau: 1, heure_debut: '08:30', heure_fin: '10:00', statut: 'planifie',
});
const aDeplacer = seance(10, 1, 1, 1);
const autre = seance(11, 2, 2, 2);
const jeu = {
  semaine: { lundi, dimanche: '2035-01-14' }, aujourdhui: '2035-01-01', horaires: {},
  creneaux: [
    { id_creneau: 1, jour_semaine: 'lundi', regime: 'initiale', heure_debut: '08:30', heure_fin: '10:00' },
    { id_creneau: 2, jour_semaine: 'lundi', regime: 'initiale', heure_debut: '10:15', heure_fin: '11:45' },
  ],
  groupes: [1, 2].map((id) => ({ id_groupe: id, id_filiere: 1, regime: 'initiale', effectif: 20 })),
  salles: [1, 2, 3].map((id) => ({ id_salle: id, id_campus: 1, disponible: true, capacite: 30, equipements: [] })),
  enseignants: [1, 2].map((id) => ({ id_user: id, statut: 'permanent' })),
  seances: [aDeplacer, autre], cours: [{ id_cours: 1, id_filiere: 1 }],
  occupations: [], enseignements: [], declarations: [], evenements: [],
  maxHeures: { groupe: 12, enseignant: 12 }, plages: {}, marges: {}, trajets: { paires: {}, defaut: 0 },
};
const libelles = { salles: { 2: { nom: 'A' }, 3: { nom: 'B' } } };
const cases = modeleGrille(jeu, { type: 'groupe', id: 1 }).cases;

test('les verdicts passent avant le jour et l’heure dans le tri', () => {
  const cases = new Map([
    ['occupe', { date: lundi, heure_debut: '08:30' }],
    ['tard', { date: lundi, heure_debut: '13:00' }],
    ['tot', { date: lundi, heure_debut: '11:00' }],
    ['avertissement', { date: lundi, heure_debut: '10:00' }],
  ]);
  const verdicts = new Map([
    ['occupe', { verdict: 'impossible' }], ['tard', { verdict: 'possible' }],
    ['tot', { verdict: 'possible' }], ['avertissement', { verdict: 'possible_mais' }],
  ]);
  assert.deepEqual(trierCreneaux(cases, verdicts).map(({ cle }) => cle), ['tot', 'tard', 'avertissement', 'occupe']);
});

test('une salle libre précède une salle occupée ; le lot peut libérer la salle', () => {
  const laCase = cases.values().next().value;
  const options = choixDeSalles({ index: indexerJeu(jeu), jeu, libelles, seance: aDeplacer, laCase, langue: 'fr' });
  assert.deepEqual(options.map(({ id, verdict }) => [id, verdict.verdict]), [[3, 'possible'], [2, 'impossible']]);
  const carte = carteDepuisPose(autre, { id_creneau: 2 });
  const jeuLot = appliquerAuJeu(jeu, ajouterCarte(lotVide(), carte));
  const libres = choixDeSalles({ index: indexerJeu(jeuLot), jeu: jeuLot, libelles, seance: aDeplacer, laCase, langue: 'fr' });
  assert.deepEqual(libres.map(({ id, verdict }) => [id, verdict.verdict]), [[2, 'possible'], [3, 'possible']]);
});

test('une autre salle est évaluée même au créneau actuel', async () => {
  const index = indexerJeu(jeu);
  const options = await choixDeCreneaux({ index, jeu, cases, seance: aDeplacer, salle: 2 });
  assert.deepEqual(options.map(({ laCase, verdict }) => [laCase.id_creneau, verdict.verdict]), [[2, 'possible'], [1, 'impossible']]);
  const memeSalle = await choixDeCreneaux({ index, jeu, cases, seance: aDeplacer, salle: 1 });
  assert.equal(memeSalle.find(({ laCase }) => laCase.id_creneau === 1).verdict.verdict, 'actuel');
});
