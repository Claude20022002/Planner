/**
 * Lot local du studio (EDT-09 E3b) : ajout, fusion sur une même séance, annuler, refaire, vider, jeu plus lot,
 * sérialisation, marques à la relecture, revalidation sur l'état final, corps d'envoi du § 4 bis.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ajouterCarte, annuler, appliquerAuJeu, cartesPourEnvoi, carteDepuisPose, cleDuLot, deserialiser, lotVide,
  lotTropGrand, marquerSelonJeu, nombreDeCartes, peutAnnuler, peutRefaire, refaire, retirerCarte, revalider, serialiser, vider,
} from './lotStudio.js';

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
    { id_creneau: 3, jour_semaine: 'mardi', heure_debut: '08:30', heure_fin: '10:15', regime: 'initiale' },
  ],
  groupes: [{ id_groupe: 2, id_groupe_parent: null, id_filiere: 1, regime: 'initiale', effectif: 20 }],
  enseignements: [], cours: [{ id_cours: 5, id_filiere: 1 }], declarations: [],
  salles: [{
    id_salle: 3, id_campus: 1, disponible: true, capacite: 40, capacite_max: null, marge_places: null,
    type_salle: 'Salle de cours', equipements: [],
  }],
  enseignants: [{ id_user: 7, statut: 'permanent', plafond: null }, { id_user: 8, statut: 'permanent', plafond: null }],
  trajets: { paires: {}, defaut: 0 }, maxHeures: { groupe: 12, enseignant: 12 }, evenements: [], plages: {}, marges: {},
  seances: [seance(10), seance(11, { id_creneau: 2, heure_debut: '10:30', heure_fin: '12:15', id_user_enseignant: 8 })],
});

const poser = (lot, s, voulu, extra) => ajouterCarte(lot, carteDepuisPose(s, voulu, extra));

test('une pose ajoute une carte deplacer ; apres ne porte que les champs qui changent', () => {
  const s = seance(10);
  const carte = carteDepuisPose(s, { date_seance: '2035-01-09', id_creneau: 3 });
  assert.equal(carte.type, 'deplacer');
  assert.equal(carte.seance.id, 10);
  assert.deepEqual(carte.apres, { date_seance: '2035-01-09', id_creneau: 3 });
  assert.equal(carte.seance.avant.maj, s.maj);
  const lot = ajouterCarte(lotVide(), carte);
  assert.equal(nombreDeCartes(lot), 1);
  assert.equal(lot.cartes[0].id, 'c-1');
});

test('une pose sur la même case n’ajoute rien', () => {
  const s = seance(10);
  const lot = poser(lotVide(), s, { date_seance: s.date_seance, id_creneau: s.id_creneau });
  assert.equal(nombreDeCartes(lot), 0);
});

test('deux poses de la même séance fusionnent : avant d’origine, apres le dernier état', () => {
  const s = seance(10);
  let lot = poser(lotVide(), s, { date_seance: '2035-01-09', id_creneau: 3 });
  lot = poser(lot, s, { date_seance: '2035-01-08', id_creneau: 2 });
  assert.equal(nombreDeCartes(lot), 1);
  assert.equal(lot.cartes[0].id, 'c-1');
  assert.deepEqual(lot.cartes[0].seance.avant.date_seance, '2035-01-08');
  assert.deepEqual(lot.cartes[0].apres, { id_creneau: 2 });
});

test('ramener la séance à sa place d’origine retire la carte', () => {
  const s = seance(10);
  let lot = poser(lotVide(), s, { id_creneau: 2 });
  lot = poser(lot, s, { date_seance: s.date_seance, id_creneau: s.id_creneau, id_salle: s.id_salle, id_user_enseignant: s.id_user_enseignant });
  assert.equal(nombreDeCartes(lot), 0);
});

test('annuler et refaire reprennent le lot pas à pas ; un nouvel ajout vide le futur', () => {
  const s = seance(10);
  let lot = poser(lotVide(), s, { id_creneau: 2 });
  lot = poser(lot, seance(11, { id_creneau: 2 }), { date_seance: '2035-01-09', id_creneau: 3 });
  assert.equal(nombreDeCartes(lot), 2);
  lot = annuler(lot);
  assert.equal(nombreDeCartes(lot), 1);
  assert.equal(peutRefaire(lot), true);
  lot = refaire(lot);
  assert.equal(nombreDeCartes(lot), 2);
  lot = annuler(lot);
  lot = poser(lot, seance(11), { date_seance: '2035-01-09', id_creneau: 3 });
  assert.equal(peutRefaire(lot), false);
  assert.equal(peutAnnuler(lot), true);
});

test('vider et retirer une carte sont des pas annulables', () => {
  let lot = poser(lotVide(), seance(10), { id_creneau: 2 });
  lot = poser(lot, seance(11), { date_seance: '2035-01-09', id_creneau: 3 });
  lot = retirerCarte(lot, 'c-1');
  assert.deepEqual(lot.cartes.map((c) => c.seance.id), [11]);
  lot = vider(lot);
  assert.equal(nombreDeCartes(lot), 0);
  lot = annuler(lot);
  assert.equal(nombreDeCartes(lot), 1);
});

test('appliquer le lot au jeu libère la case d’origine et occupe la nouvelle, heures comprises', () => {
  const g = jeu();
  const lot = poser(lotVide(), g.seances[0], { date_seance: '2035-01-09', id_creneau: 3 });
  const apres = appliquerAuJeu(g, lot);
  const s = apres.seances.find((x) => x.id_affectation === 10);
  assert.equal(s.date_seance, '2035-01-09');
  assert.equal(s.id_creneau, 3);
  assert.equal(s.heure_debut, '08:30');
  assert.equal(g.seances[0].date_seance, '2035-01-08');
  assert.equal(apres.seances.find((x) => x.id_affectation === 11).id_creneau, 2);
});

test('le jeu plus le lot : une séance déjà déplacée ne gêne plus sa case d’origine', () => {
  const g = jeu();
  const lot = poser(lotVide(), g.seances[0], { date_seance: '2035-01-09', id_creneau: 3 });
  const jeuLot = appliquerAuJeu(g, lot);
  const occupeOrigine = jeuLot.seances.some((s) => s.date_seance === '2035-01-08' && s.id_creneau === 1);
  const occupeCible = jeuLot.seances.some((s) => s.id_affectation === 10 && s.date_seance === '2035-01-09' && s.id_creneau === 3);
  assert.equal(occupeOrigine, false);
  assert.equal(occupeCible, true);
});

test('sérialiser puis relire rend les mêmes cartes, sans historique d’annulation', () => {
  let lot = poser(lotVide(), seance(10), { id_creneau: 2 });
  lot = poser(lot, seance(11), { date_seance: '2035-01-09', id_creneau: 3 });
  const relu = deserialiser(serialiser(lot));
  assert.equal(nombreDeCartes(relu), 2);
  assert.equal(relu.cartes[0].id, 'c-1');
  assert.equal(peutAnnuler(relu), false);
  assert.equal(relu.prochainId, 3);
  assert.equal(nombreDeCartes(deserialiser('pas du json')), 0);
});

test('la clé de sessionStorage distingue école, compte, vue, entité et semaine', () => {
  const a = cleDuLot({ ecole: 'ecole-a', compte: 4, vue: 'groupe', id: 2, semaine: '2035-01-08' });
  const b = cleDuLot({ ecole: 'ecole-a', compte: 4, vue: 'groupe', id: 2, semaine: '2035-01-15' });
  const c = cleDuLot({ ecole: 'ecole-b', compte: 4, vue: 'groupe', id: 2, semaine: '2035-01-08' });
  assert.notEqual(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^planner\.studio\.lot\./);
});

test('à la relecture, une séance dont le maj a changé ou qui a disparu est marquée, la carte reste', () => {
  const g = jeu();
  let lot = poser(lotVide(), g.seances[0], { id_creneau: 2 });
  lot = poser(lot, g.seances[1], { date_seance: '2035-01-09', id_creneau: 3 });
  const jeuChange = { ...g, seances: [{ ...g.seances[0], maj: '2035-01-02T00:00:00.000Z' }] };
  const marque = marquerSelonJeu(lot, jeuChange);
  assert.equal(marque.cartes[0].marque, 'seance_changee');
  assert.equal(marque.cartes[1].marque, 'seance_absente');
  assert.equal(nombreDeCartes(marque), 2);
  const stable = marquerSelonJeu(lot, g);
  assert.equal(stable.cartes[0].marque, undefined);
});

test('revalider pose chaque carte sur le jeu plus tout le lot', () => {
  const g = jeu();
  let lot = poser(lotVide(), g.seances[0], { id_creneau: 2 });
  const vus = [];
  lot = revalider(lot, g, (_, pose) => {
    vus.push({ id: pose.id_affectation, creneau: pose.id_creneau });
    return { verdict: 'possible', violations: [] };
  });
  assert.deepEqual(vus, [{ id: 10, creneau: 2 }]);
  assert.equal(lot.cartes[0].verdict, 'possible');
});

test('le vrai évaluateur : déplacer sur la case de l’autre séance rend un conflit', () => {
  const g = jeu();
  const lot = revalider(poser(lotVide(), g.seances[0], { id_creneau: 2 }), g);
  assert.equal(lot.cartes[0].verdict, 'impossible');
  assert.ok(lot.cartes[0].violations.some((v) => v.code === 'conflit_groupe' || v.code === 'conflit_salle'));
});

test('cartesPourEnvoi ne garde que les champs du contrat POST /lots', () => {
  const lot = poser(lotVide(), seance(10), { date_seance: '2035-01-09', id_creneau: 3 }, { verdict: 'possible', violations: [] });
  const [carte] = cartesPourEnvoi(lot);
  assert.deepEqual(Object.keys(carte).sort(), ['apres', 'forcer', 'id', 'objet', 'origine', 'seance', 'type']);
  assert.deepEqual(Object.keys(carte.seance).sort(), ['avant', 'id']);
  assert.equal(carte.objet, 'seance');
  assert.equal(carte.origine, 'main');
  assert.equal(carte.forcer, false);
  assert.equal(carte.verdict, undefined);
  assert.equal(carte.justification, undefined);
});

test('une carte forcée porte sa justification ; cartesPourEnvoi ne l’envoie que si forcer', () => {
  const s = seance(10);
  const refusee = ajouterCarte(lotVide(), carteDepuisPose(s, { id_creneau: 2 }, { forcer: true, justification: '  x' }));
  assert.equal(nombreDeCartes(refusee), 0);
  const lot = ajouterCarte(lotVide(), carteDepuisPose(s, { id_creneau: 2 }, {
    forcer: true, justification: '  Salle partagée ce jour  ', verdict: 'impossible',
  }));
  assert.equal(lot.cartes[0].forcer, true);
  assert.equal(lot.cartes[0].justification, 'Salle partagée ce jour');
  const [envoi] = cartesPourEnvoi(lot);
  assert.equal(envoi.justification, 'Salle partagée ce jour');
  assert.deepEqual(Object.keys(envoi).sort(), ['apres', 'forcer', 'id', 'justification', 'objet', 'origine', 'seance', 'type']);
});

test('lotTropGrand : plus de 200 cartes', () => {
  const cartes = Array.from({ length: 201 }, (_, i) => ({
    id: `c-${i + 1}`, objet: 'seance', type: 'deplacer', origine: 'main', forcer: false,
    seance: { id: i + 1, avant: { date_seance: '2035-01-08', id_creneau: 1, id_salle: 3, id_user_enseignant: 7, maj: null } },
    apres: { id_creneau: 2 },
  }));
  assert.equal(lotTropGrand({ cartes }), true);
  assert.equal(lotTropGrand({ cartes: cartes.slice(0, 2) }), false);
});
