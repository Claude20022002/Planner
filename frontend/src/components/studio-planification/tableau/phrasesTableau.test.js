/**
 * Phrases du tableau du jour (EDT-09 P1, pas 2) : heures, titre du jour, en-têtes de lignes, de colonnes et de
 * sections, cartes selon le regroupement, cases prises, libellés absents. Le traducteur d'essai lit le vrai
 * dictionnaire français, avec ses pluriels (`_one`, `_other`) et ses variables.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from '../../../i18n/studioPlanification/tableau.fr.js';
import { cleDeCase, modeleTableau } from './modeleTableau.js';
import {
  enteteDeColonne, enteteDeLigne, enteteDeSection, heureCourte, motsDuTableau, rangeesDe, texteDeLaCarte, textesDuJour,
  titreDuJour,
} from './phrasesTableau.js';
import { MARDI, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

// Règle de pluriel du français, comme i18next : 0 et 1 prennent la forme `_one`
const pluriel = new Intl.PluralRules('fr');
const t = (cle, vars = {}) => {
  const lire = (c) => c.split('.').reduce((o, k) => o?.[k], fr);
  const forme = vars.count === undefined ? lire(cle) : lire(`${cle}_${pluriel.select(vars.count)}`) ?? lire(cle);
  assert.equal(typeof forme, 'string', `clé absente : ${cle}`);
  return forme.replace(/{{(\w+)}}/g, (_, k) => String(vars[k]));
};
const modele = (regroupement, libelles = libellesEssai()) => modeleTableau(jeuEssai(), libelles, { date: MARDI, regroupement });

test('heures à la française, et ailleurs sans zéro en tête', () => {
  assert.equal(heureCourte('08:30', 'fr'), '8 h 30');
  assert.equal(heureCourte('10:00', 'fr-FR'), '10 h');
  assert.equal(heureCourte('08:30', 'en'), '8:30');
});

test('titre du jour avec sa capitale', () => {
  assert.equal(titreDuJour(MARDI, 'fr'), 'Mardi 9 janvier');
  assert.equal(titreDuJour(MARDI, 'en'), 'Tuesday, January 9');
});

test('en-têtes : salle avec ses places, ligne « sans salle », pluriel du nom accessible', () => {
  const m = modele('salles');
  const b12 = enteteDeLigne(m.lignes.find((l) => l.id === 10), t);
  assert.equal(b12.visible, 'B12 · 40 places · 1');
  assert.equal(b12.nom, 'B12, 1 séance ce jour');
  assert.equal(enteteDeLigne(m.lignes.find((l) => l.id === 12), t).nom, 'A1, 0 séance ce jour');
  assert.equal(enteteDeLigne(m.lignes.at(-1), t).visible, 'Sans salle · 1');
  assert.equal(enteteDeSection(m.sections.at(-1), t), 'Sans salle · 1 séance');
  assert.equal(enteteDeSection(m.sections[1], t), 'Nord · 3 séances');
});

test('en-têtes : enseignant, enseignement, et repli sans libellé', () => {
  assert.equal(enteteDeLigne(modele('enseignants').lignes[0], t).visible, 'Bo Diallo · 2');
  const ens = modele('enseignements').lignes.find((l) => l.cle === 'enseignement:50');
  assert.equal(enteteDeLigne(ens, t).visible, 'CM Systèmes · L2 Info · 1');
  assert.equal(enteteDeLigne(modele('salles', {}).lignes[0], t).visible, 'Sans nom · 40 places · 1');
  assert.equal(enteteDeSection({ type: 'departement', nom: null, compte: 2 }, t), 'Sans département · 2 séances');
});

test('en-tête de colonne : heure du début et compte ; nom accessible avec la plage', () => {
  const [premiere] = modele('salles').colonnes;
  assert.deepEqual(enteteDeColonne(premiere, t, 'fr'), { visible: '8 h 30 · 2', nom: '8 h 30 – 10 h 15, 2 séances' });
});

test('carte : module avec sa nature, détails selon le regroupement, effectif sur capacité, filet de filière', () => {
  const m = modele('salles');
  const cm = m.cases.get(cleDeCase('salle:10', MARDI, '08:30-10:15')).seances[0];
  const carte = texteDeLaCarte(cm, { contexte: m.contexte, regroupement: 'salles', t });
  assert.equal(carte.module, 'CM Systèmes');
  assert.equal(carte.details, 'Ana Zola · L2 Info');
  assert.equal(carte.effectif, '60/40');
  assert.equal(carte.nom, 'CM Systèmes, Ana Zola · L2 Info, 60 étudiants pour 40 places');
  assert.match(carte.filet, /^#[0-9A-F]{6}$/i);
  assert.equal(texteDeLaCarte(cm, { contexte: m.contexte, regroupement: 'enseignants', t }).details, 'B12 · L2 Info');
  assert.equal(texteDeLaCarte(cm, { contexte: m.contexte, regroupement: 'groupes', t }).details, 'Ana Zola · B12');
});

test('carte : sans salle, pas d’effectif ; hors portée, le dit dans son nom', () => {
  const m = modele('salles');
  const sansSalle = { ...jeuEssai().seances[3], horsPortee: true };
  const carte = texteDeLaCarte(sansSalle, { contexte: m.contexte, regroupement: 'groupes', t });
  assert.equal(carte.details, 'Ana Zola · Sans salle');
  assert.equal(carte.effectif, null);
  assert.equal(carte.nom, 'Anglais, Ana Zola · Sans salle, Hors de votre portée');
});

test('cases prises : « pris par CM » dans Groupes, et chaque texte calculé une fois par séance', () => {
  const m = modele('groupes');
  const { cartes, pris } = textesDuJour(m, { t });
  assert.deepEqual(pris.get(100), { visible: 'pris par CM', nom: 'Pris par CM de L2 Info sur ce créneau' });
  assert.deepEqual([...cartes.keys()].sort(), [100, 101, 102, 103]);
});

test('rangées : une ligne de titre au début de chaque section, puis ses lignes et leurs cases dans l’ordre des colonnes', () => {
  const m = modele('salles');
  const rangees = rangeesDe(m, t);
  const sections = rangees.filter((r) => r.type === 'section');
  assert.equal(sections.length, m.sections.length);
  assert.equal(rangees[0].type, 'section');
  assert.equal(rangees.filter((r) => r.type === 'ligne').length, m.lignes.length);
  const b12 = rangees.find((r) => r.cle === 'salle:10');
  assert.deepEqual(b12.cases.map((c) => c.bande), m.colonnes.map((c) => c.cle));
  assert.equal(b12.entete.visible, 'B12 · 40 places · 1');
  assert.ok(rangeesDe(modele('enseignants'), t).every((r) => r.type === 'ligne'), 'pas de section sans section');
});

test('mots des cartes : marques de la piste S, statuts, reste nommé', () => {
  const mots = motsDuTableau(t);
  assert.equal(mots.marques.verrouillee, 'Verrouillée');
  assert.equal(mots.marques.reporte, 'Reportée');
  assert.equal(mots.plus(3), '+3');
  assert.equal(mots.reste('TD Réseaux ; TP Java'), 'Et aussi : TD Réseaux ; TP Java');
});
