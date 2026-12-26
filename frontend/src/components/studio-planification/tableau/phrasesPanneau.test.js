/**
 * Panneau après dépose (EDT-09 P1, pas 6) : titre avec ou sans salle, ligne enseignant et quand (horaire du jour
 * compris), les trois phrases (aucun conflit, réajustées, sans place), la réserve d'une case qui n'était pas libre,
 * l'annonce entière ; et le jour suivant qui a des séances, pour le jour vide.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from '../../../i18n/studioPlanification/tableau.fr.js';
import { modeleTableau } from './modeleTableau.js';
import { jourSuivantAvecSeances } from './navigationTableau.js';
import { phrasesDuPanneau, quandDeLaPose } from './phrasesPanneau.js';
import { LUNDI, MARDI, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

const pluriel = new Intl.PluralRules('fr');
const t = (cle, vars = {}) => {
  const lire = (c) => c.split('.').reduce((o, k) => o?.[k], fr);
  const forme = vars.count === undefined ? lire(cle) : lire(`${cle}_${pluriel.select(vars.count)}`) ?? lire(cle);
  return String(forme).replace(/{{(\w+)}}/g, (_, k) => String(vars[k]));
};
const jeu = jeuEssai();
const { contexte } = modeleTableau(jeu, libellesEssai(), { date: MARDI });
const seance = (id) => jeu.seances.find((s) => s.id_affectation === id);
const phrases = (depot) => phrasesDuPanneau({ touchees: [], sansPlace: [], verdict: 'possible', ...depot }, { jeu, contexte, t, langue: 'fr' });

test('quand : jour et heure de début, avec l’horaire du jour', () => {
  assert.equal(quandDeLaPose(jeu, { date_seance: MARDI, id_creneau: 1 }, 'fr'), 'mardi 8 h 30');
  assert.equal(quandDeLaPose(jeu, { date_seance: MARDI, id_creneau: 2 }, 'fr'), 'mardi 10 h');
  assert.equal(quandDeLaPose(jeu, {}, 'fr'), null);
});

test('déplacé en une salle : titre, ligne, aucun conflit', () => {
  const p = phrases({ seance: seance(101), apres: { date_seance: MARDI, id_creneau: 1, id_salle: 12 } });
  assert.equal(p.titre, 'TD Réseaux déplacé en A1');
  assert.equal(p.sousTitre, 'Bo Diallo · mardi 8 h 30');
  assert.equal(p.phrase, 'Aucun conflit. Aucun groupe ne perd de séance.');
  assert.equal(p.annonce, 'TD Réseaux déplacé en A1. Bo Diallo · mardi 8 h 30. Aucun conflit. Aucun groupe ne perd de séance.');
});

test('sans salle : titre court ; case qui n’était pas libre : la réserve', () => {
  const p = phrases({ seance: seance(103), apres: { date_seance: MARDI, id_creneau: 1 }, verdict: 'possible_mais' });
  assert.equal(p.titre, 'Anglais déplacé');
  assert.equal(p.phrase, 'La case n’était pas libre : à vérifier. Aucun groupe ne perd de séance.');
});

test('réajustées, puis sans place (qui l’emporte), et la liste de ce qui bouge', () => {
  const touchees = [{ seance: seance(100), apres: { date_seance: MARDI, id_creneau: 2 } }, seance(102)];
  let p = phrases({ seance: seance(101), apres: { id_salle: 12 }, touchees });
  assert.equal(p.phrase, '2 séances réajustées, à vérifier.');
  assert.deepEqual(p.touchees, ['CM Systèmes · mardi 10 h', 'TD Bases de données · mardi 8 h 30']);
  p = phrases({ seance: seance(101), apres: { id_salle: 12 }, touchees, sansPlace: [{ seance: seance(100) }] });
  assert.equal(p.phrase, '1 séance n’a pas de place : CM Systèmes.');
});

test('jour vide : le jour suivant qui porte une séance, sinon rien', () => {
  assert.equal(jourSuivantAvecSeances(jeu, LUNDI), MARDI);
  assert.equal(jourSuivantAvecSeances(jeu, MARDI), null);
  assert.equal(jourSuivantAvecSeances({}, MARDI), null);
});
