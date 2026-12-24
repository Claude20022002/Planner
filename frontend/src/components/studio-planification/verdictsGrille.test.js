/**
 * Verdicts de la grille du studio (EDT-09 E2, pas 4) : la case atteinte d'abord, le créneau du régime du groupe
 * posé, la case de la séance marquée « actuel », un calcul annulé rend null, et les trois états sur le vrai
 * évaluateur (la parité avec `validerAffectation` est testée côté serveur, parite-navigateur.test.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerVerdicts, creneauDeLaPose, indexerJeu, posesDe } from './verdictsGrille.js';

const sansAttente = () => Promise.resolve();
const jeu = {
  creneaux: [
    { id_creneau: 1, jour_semaine: 'lundi', heure_debut: '08:30', heure_fin: '10:15', regime: 'initiale' },
    { id_creneau: 4, jour_semaine: 'lundi', heure_debut: '08:30', heure_fin: '10:15', regime: 'alternance' },
  ],
  groupes: [{ id_groupe: 2, regime: 'alternance' }],
};
const caseDe = (date, ligne, seances = [], id = 1, jour = 'lundi') => ({ date, ligne, jour, id_creneau: id, seances });
const seance = { id_affectation: 10, id_groupe: 2, date_seance: '2035-01-08', id_creneau: 4 };

test('la pose prend le créneau du régime du groupe, même jour et même bande', () => {
  assert.equal(creneauDeLaPose(jeu, seance, caseDe('2035-01-08', '08:30-10:15')), 4);
  assert.equal(creneauDeLaPose(jeu, { ...seance, id_groupe: 99 }, caseDe('2035-01-08', '08:30-10:15')), 1);
});

test('la case atteinte passe d’abord, les autres gardent leur ordre', () => {
  const cases = [caseDe('a', 'x'), caseDe('b', 'x'), caseDe('c', 'x')];
  assert.deepEqual(posesDe(jeu, seance, cases, 'c|x').map((p) => p.cle), ['c|x', 'a|x', 'b|x']);
  assert.deepEqual(posesDe(jeu, seance, cases).map((p) => p.cle), ['a|x', 'b|x', 'c|x']);
});

test('chaque case a son verdict ; celle de la séance est « actuel » et n’est pas évaluée', async () => {
  const evaluees = [];
  const evaluer = (_, pose) => {
    evaluees.push(pose.date_seance);
    return { verdict: pose.date_seance === 'b' ? 'impossible' : 'possible', violations: [] };
  };
  const cases = [caseDe('a', 'x'), caseDe('b', 'x'), caseDe('2035-01-08', '08:30-10:15', [seance])];
  const v = await calculerVerdicts({}, jeu, seance, cases, { evaluer, ceder: sansAttente, premiere: 'b|x' });
  assert.deepEqual(evaluees, ['b', 'a']);
  assert.equal(v.get('a|x').verdict, 'possible');
  assert.equal(v.get('b|x').verdict, 'impossible');
  assert.equal(v.get('2035-01-08|08:30-10:15').verdict, 'actuel');
});

test('un calcul annulé rend null', async () => {
  const controle = new AbortController();
  controle.abort();
  const v = await calculerVerdicts({}, jeu, seance, [caseDe('a', 'x')], { signal: controle.signal, ceder: sansAttente, evaluer: () => ({}) });
  assert.equal(v, null);
});

test('le vrai évaluateur : un conflit de groupe rend la case impossible, une case libre possible', async () => {
  const creneau = (id, jour, debut, fin) => ({ id_creneau: id, jour_semaine: jour, heure_debut: debut, heure_fin: fin, regime: 'initiale' });
  const seanceDe = (id, date, idCreneau, enseignant, [heure_debut, heure_fin]) => ({
    id_affectation: id, date_seance: date, id_creneau: idCreneau, heure_debut, heure_fin, statut: 'planifie',
    id_groupe: 2, id_user_enseignant: enseignant, id_salle: 3, id_cours: 5,
  });
  const jeuReel = {
    semaine: { lundi: '2035-01-08', dimanche: '2035-01-14' }, aujourdhui: '2035-01-01', horaires: {}, occupations: [],
    creneaux: [creneau(1, 'lundi', '08:30', '10:15'), creneau(2, 'lundi', '10:30', '12:15'), creneau(3, 'mardi', '08:30', '10:15')],
    groupes: [{ id_groupe: 2, id_groupe_parent: null, id_filiere: 1, regime: 'initiale', effectif: 20 }],
    enseignements: [], cours: [{ id_cours: 5, id_filiere: 1 }], declarations: [],
    salles: [{
      id_salle: 3, id_campus: 1, disponible: true, capacite: 40, capacite_max: null, marge_places: null, type_salle: 'Salle de cours', equipements: [],
    }],
    enseignants: [{ id_user: 7, statut: 'permanent', plafond: null }, { id_user: 8, statut: 'permanent', plafond: null }],
    trajets: { paires: {}, defaut: 0 }, maxHeures: { groupe: 12, enseignant: 12 }, evenements: [], plages: {}, marges: {},
    seances: [seanceDe(10, '2035-01-08', 2, 7, ['10:30', '12:15']), seanceDe(11, '2035-01-08', 1, 8, ['08:30', '10:15'])],
  };
  const [choisie, autre] = jeuReel.seances;
  const cases = [
    caseDe('2035-01-08', '08:30-10:15', [autre], 1), caseDe('2035-01-08', '10:30-12:15', [choisie], 2),
    caseDe('2035-01-09', '08:30-10:15', [], 3, 'mardi'),
  ];
  const v = await calculerVerdicts(indexerJeu(jeuReel), jeuReel, choisie, cases, { ceder: sansAttente });
  const codes = (cle) => v.get(cle).violations.map((x) => x.code);
  assert.equal(v.get('2035-01-08|08:30-10:15').verdict, 'impossible', codes('2035-01-08|08:30-10:15').join());
  assert.ok(codes('2035-01-08|08:30-10:15').includes('conflit_groupe'));
  assert.equal(v.get('2035-01-09|08:30-10:15').verdict, 'possible', codes('2035-01-09|08:30-10:15').join());
  assert.equal(v.get('2035-01-08|10:30-12:15').verdict, 'actuel');
});
