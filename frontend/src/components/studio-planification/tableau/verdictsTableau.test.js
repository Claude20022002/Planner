/**
 * Verdicts du tableau du jour (EDT-09 P1, pas 3) : cases cibles selon le regroupement, salle de la ligne, ordre des
 * rangées depuis le pointeur, case actuelle, publication par tranches, annulation, table par ligne.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexerJeu } from '../../../../../shared/planning/verdict/index.js';
import { cleDeCase, modeleTableau } from './modeleTableau.js';
import {
  AVEC_BULLE, calculerVerdictsTableau, fusionnerVerdicts, lignesCibles, ordreDesLignes, posesDuTableau, poseVers, texteDuVerdict,
} from './verdictsTableau.js';
import { MARDI, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

const jeu = jeuEssai();
const modele = (regroupement) => modeleTableau(jeu, libellesEssai(), { date: MARDI, regroupement });
const cm = jeu.seances.find((s) => s.id_affectation === 100); // CM de L2 Info, B12, mardi 8 h 30, Ana Zola et Cy Diallo
const immediat = () => Promise.resolve();
const evaluerFaux = (_index, pose) => ({ verdict: pose.id_salle === 12 ? 'impossible' : 'possible', violations: [] });

test('ordre des lignes : depuis celle du pointeur, puis au-dessus et au-dessous, de plus en plus loin', () => {
  assert.deepEqual(ordreDesLignes(['a', 'b', 'c', 'd', 'e'], 'd'), ['d', 'c', 'e', 'b', 'a']);
  assert.deepEqual(ordreDesLignes(['a', 'b', 'c'], 'inconnue'), ['a', 'b', 'c']);
  assert.deepEqual(ordreDesLignes([], 'a'), []);
});

test('Salles : toute la vue est cible, la salle vient de la ligne, la case atteinte passe en premier', () => {
  const m = modele('salles');
  const premiere = cleDeCase('salle:11', MARDI, '10:30-12:15');
  const { poses, fixes } = posesDuTableau(jeu, m, cm, premiere);
  assert.deepEqual(fixes.map((f) => [f.cle, f.resultat.verdict]), [[cleDeCase('salle:10', MARDI, '08:30-10:15'), 'actuel']]);
  assert.equal(poses.length, m.lignes.length * m.colonnes.length - 1);
  assert.equal(poses[0].cle, premiere);
  assert.deepEqual([poses[0].pose.id_salle, poses[0].pose.id_creneau, poses[0].pose.date_seance], [11, 2, MARDI]);
  assert.deepEqual([...new Set(poses.map((p) => p.cleLigne))], ['salle:11', 'salle:12', 'salle:10', 'salle:14', 'salle:aucune']);
  assert.equal(poses.find((p) => p.cleLigne === 'salle:aucune').pose.id_salle, null);
});

test('Enseignants : seules les lignes de la séance sont cibles, les autres « Pas sur cette ligne »', () => {
  const m = modele('enseignants');
  assert.deepEqual([...lignesCibles(m, cm)].sort(), ['enseignant:7', 'enseignant:9']);
  const { poses, fixes } = posesDuTableau(jeu, m, cm);
  const parVerdict = (v) => fixes.filter((f) => f.resultat.verdict === v).map((f) => f.cleLigne);
  assert.deepEqual(parVerdict('actuel').sort(), ['enseignant:7', 'enseignant:9']);
  assert.deepEqual([...new Set(parVerdict('horsLigne'))], ['enseignant:8']);
  assert.ok(poses.every((p) => p.pose.id_salle === 10 && ['enseignant:7', 'enseignant:9'].includes(p.cleLigne)));
  assert.ok(poses.every((p) => !('horsPortee' in p.pose)));
});

test('table par ligne : seules les lignes touchées changent d’objet', () => {
  const avant = new Map([['a', new Map([['a|1', { verdict: 'possible' }]])], ['b', new Map()]]);
  const apres = fusionnerVerdicts(avant, [{ cle: 'a|2', cleLigne: 'a', resultat: { verdict: 'impossible' } }]);
  assert.notEqual(apres.get('a'), avant.get('a'));
  assert.equal(apres.get('b'), avant.get('b'));
  assert.equal(apres.get('a').size, 2);
  assert.equal(avant.get('a').size, 1, 'l’ancienne table ne bouge pas');
});

test('calcul : chaque tranche est publiée, et toutes les cases ont un verdict à la fin', async () => {
  const m = modele('salles');
  const tranches = [];
  const verdicts = await calculerVerdictsTableau(indexerJeu(jeu), jeu, m, cm, {
    surTranche: (arrivees) => tranches.push(arrivees.length), ceder: immediat, budgetMs: 0, evaluer: evaluerFaux,
  });
  assert.equal(verdicts.size, m.cases.size);
  assert.equal(tranches[0], 1, 'la case actuelle d’abord, sans calcul');
  assert.equal(tranches.reduce((a, b) => a + b, 0), m.cases.size);
  assert.ok(tranches.length > 2, 'plusieurs tranches publiées');
  assert.equal(verdicts.get(cleDeCase('salle:12', MARDI, '13:00-14:45')).verdict, 'impossible');
});

test('calcul annulé : rien de plus n’est publié, et le résultat est null', async () => {
  const controle = new AbortController();
  let publiees = 0;
  const verdicts = await calculerVerdictsTableau(indexerJeu(jeu), jeu, modele('salles'), cm, {
    signal: controle.signal, ceder: immediat, budgetMs: 0, evaluer: evaluerFaux,
    surTranche: (arrivees) => {
      publiees += arrivees.length;
      if (publiees >= 3) controle.abort();
    },
  });
  assert.equal(verdicts, null);
  assert.equal(publiees, 3);
});

test('avec l’évaluateur unique : un verdict connu pour chaque case', async () => {
  const m = modele('groupes');
  const verdicts = await calculerVerdictsTableau(indexerJeu(jeu), jeu, m, cm, { ceder: immediat });
  assert.equal(verdicts.size, m.cases.size);
  const connus = new Set(['possible', 'possible_mais', 'impossible', 'actuel', 'horsLigne']);
  assert.ok([...verdicts.values()].every((v) => connus.has(v.verdict)));
});

test('texte de la bulle et de la pastille : le mot, puis la raison courte s’il y en a une', () => {
  const mots = { verdict: { possible: 'Libre', impossible: 'Impossible', horsLigne: 'Pas sur cette ligne' } };
  const raison = (v) => (v.verdict === 'impossible' ? 'Salle déjà prise : B12' : '');
  assert.equal(texteDuVerdict({ verdict: 'impossible', violations: [] }, mots, raison), 'Impossible · Salle déjà prise : B12');
  assert.equal(texteDuVerdict({ verdict: 'possible', violations: [] }, mots, raison), 'Libre');
  assert.equal(texteDuVerdict(null, mots, raison), null);
  assert.ok(AVEC_BULLE.includes('horsLigne') && !AVEC_BULLE.includes('possible'));
});

test('pose vers une case : date et créneau de la case ; salle de la ligne dans Salles seulement', () => {
  const salles = modele('salles');
  assert.deepEqual(poseVers(jeu, salles, cm, cleDeCase('salle:11', MARDI, '10:30-12:15')), { date_seance: MARDI, id_creneau: 2, id_salle: 11 });
  assert.deepEqual(poseVers(jeu, salles, cm, cleDeCase('salle:aucune', MARDI, '13:00-14:45')), { date_seance: MARDI, id_creneau: 4, id_salle: null });
  assert.deepEqual(poseVers(jeu, modele('enseignants'), cm, cleDeCase('enseignant:7', MARDI, '10:30-12:15')), { date_seance: MARDI, id_creneau: 2 });
  assert.equal(poseVers(jeu, salles, cm, 'inconnue'), null);
});
