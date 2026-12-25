/**
 * Recherche du tableau du jour (EDT-09 P1, pas 5) : accents et majuscules, plusieurs mots, ordre de lecture, une
 * séance sur deux lignes comptée une fois, recherche trop courte, règle de style limitée aux identifiants.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from '../../../i18n/studioPlanification/tableau.fr.js';
import { modeleTableau } from './modeleTableau.js';
import { rangeesDe, textesDuJour } from './phrasesTableau.js';
import { chercherSeances, motsCherches, normaliser, regleDeRecherche } from './rechercheTableau.js';
import { MARDI, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

const pluriel = new Intl.PluralRules('fr');
const t = (cle, vars = {}) => {
  const lire = (c) => c.split('.').reduce((o, k) => o?.[k], fr);
  const forme = vars.count === undefined ? lire(cle) : lire(`${cle}_${pluriel.select(vars.count)}`) ?? lire(cle);
  return String(forme).replace(/{{(\w+)}}/g, (_, k) => String(vars[k]));
};
const chercher = (regroupement, texte) => {
  const m = modeleTableau(jeuEssai(), libellesEssai(), { date: MARDI, regroupement });
  return chercherSeances(rangeesDe(m, t), textesDuJour(m, { t }), texte);
};

test('accents, majuscules et espaces ne comptent pas ; moins de deux caractères : rien', () => {
  assert.equal(normaliser('Réseaux ÉTÉ'), 'reseaux ete');
  assert.deepEqual(motsCherches('  Bo   Diallo '), ['bo', 'diallo']);
  assert.deepEqual(motsCherches('a'), []);
  assert.deepEqual(chercher('salles', 'x'), []);
});

test('chaque mot doit y être ; ordre de lecture du tableau', () => {
  assert.deepEqual(chercher('salles', 'reseaux').map((x) => x.id).sort(), [101, 102]);
  assert.deepEqual(chercher('salles', 'reseaux td1').map((x) => x.id), [101]);
  assert.deepEqual(chercher('salles', 'diallo').map((x) => x.id).sort(), [101, 102]);
  assert.deepEqual(chercher('salles', 'diallo bases').map((x) => x.id), [102]);
  assert.deepEqual(chercher('salles', 'inconnu'), []);
});

test('une séance sur deux lignes (co-enseignants) n’est trouvée qu’une fois, sur sa première case', () => {
  const trouvees = chercher('enseignants', 'systemes');
  assert.equal(trouvees.length, 1);
  assert.equal(trouvees[0].id, 100);
});

test('règle de style : seulement les identifiants numériques, dans un seul tableau', () => {
  assert.equal(regleDeRecherche('t1', []), '');
  const regle = regleDeRecherche('t1', [{ id: 101 }, { id: '102"]{}' }]);
  assert.match(regle, /\[data-tdj="t1"\] \.tdj-carte\[data-seance="101"\]/);
  assert.doesNotMatch(regle, /102/);
});
