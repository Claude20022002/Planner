/**
 * Regroupements du tableau du jour (EDT-09 P1, pas 1) : lignes et ordre des cinq regroupements, sections, filtre de
 * campus, portée du compte, arbre des groupes, libellés absents, et les aides du contexte (tri, lignée des groupes).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ancetresDe, campusDesSalles, comparerNoms, contexteDe, descendantsDe } from './contexteTableau.js';
import { CLE_SANS_SALLE, REGROUPEMENTS, REGROUPEMENT_PAR_DEFAUT, regleDe, regroupementValide } from './regroupements.js';
import { horsFiliere3, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

const lignes = (regroupement, options, libelles = libellesEssai()) => regleDe(regroupement).lignes(contexteDe(jeuEssai(), libelles, options));
const cles = (r) => r.lignes.map((l) => l.cle);

test('les cinq regroupements, Salles par défaut', () => {
  assert.deepEqual(REGROUPEMENTS, ['enseignants', 'salles', 'enseignements', 'departements', 'groupes']);
  assert.equal(REGROUPEMENT_PAR_DEFAUT, 'salles');
  assert.equal(regroupementValide('groupes'), 'groupes');
  assert.equal(regroupementValide('__proto__'), 'salles');
});

test('Salles : par campus puis par nom, nombres dans l’ordre ; une salle indisponible seulement si elle porte une séance', () => {
  const r = lignes('salles');
  assert.deepEqual(cles(r), ['salle:12', 'salle:11', 'salle:10', 'salle:14', CLE_SANS_SALLE]);
  assert.deepEqual(r.sections.map((s) => [s.cle, s.nom]), [['campus:2', 'Centre'], ['campus:1', 'Nord'], ['campus:aucun', null]]);
  const b12 = r.lignes.find((l) => l.id === 10);
  assert.deepEqual([b12.nom, b12.capacite, b12.nature], ['B12', 40, 'TD']);
  assert.equal(r.lignes.find((l) => l.id === 14).disponible, false);
});

test('Salles : le filtre de campus garde ses salles et retire la ligne « sans salle »', () => {
  assert.deepEqual(cles(lignes('salles', { campus: 1 })), ['salle:11', 'salle:10', 'salle:14']);
});

test('Salles : sans libellés, les lignes restent, sans nom, dans l’ordre des identifiants', () => {
  const r = lignes('salles', {}, {});
  assert.deepEqual(cles(r), ['salle:10', 'salle:11', 'salle:14', 'salle:12', CLE_SANS_SALLE]);
  assert.equal(r.lignes[0].nom, null);
});

test('Enseignants : titulaires et co-enseignants de la semaine, par nom puis prénom', () => {
  const r = lignes('enseignants');
  assert.deepEqual(cles(r), ['enseignant:8', 'enseignant:9', 'enseignant:7']);
  assert.equal(r.lignes[0].statut, 'vacataire');
  assert.deepEqual(r.sections, []);
});

test('Enseignants : un compte limité ne voit que ceux qui ont une séance dans sa portée', () => {
  const jeu = jeuEssai();
  jeu.seances.push({ ...jeu.seances[3], id_affectation: 107, id_user_enseignant: 20 });
  const r = regleDe('enseignants').lignes(contexteDe(jeu, libellesEssai(), { estDansLaPortee: horsFiliere3 }));
  assert.ok(!cles(r).includes('enseignant:20'));
  assert.ok(cles(regleDe('enseignants').lignes(contexteDe(jeu, libellesEssai()))).includes('enseignant:20'));
});

test('Départements : sections par département de l’enseignant, puis par nom', () => {
  const r = lignes('departements');
  assert.deepEqual(cles(r), ['enseignant:9', 'enseignant:7', 'enseignant:8']);
  assert.deepEqual(r.sections.map((s) => s.nom), ['Informatique', 'Réseaux']);
});

test('Groupes : arbre par filière, promotion puis TD et TP en retrait ; hors portée retiré', () => {
  const r = lignes('groupes', { estDansLaPortee: horsFiliere3 });
  assert.deepEqual(r.lignes.map((l) => [l.cle, l.retrait]), [
    ['groupe:1', 0], ['groupe:2', 1], ['groupe:4', 2], ['groupe:3', 1], ['groupe:5', 0],
  ]);
  assert.deepEqual(r.sections.map((s) => [s.cle, s.nom]), [['filiere:1', 'Informatique'], ['filiere:2', 'Réseaux']]);
  assert.ok(cles(lignes('groupes')).includes('groupe:6'));
});

test('Enseignements : une ligne par enseignement (sinon cours et groupe), par module, nature, groupe', () => {
  const r = lignes('enseignements', { estDansLaPortee: horsFiliere3 });
  assert.deepEqual(cles(r), ['enseignement:52', 'enseignement:51', 'cours:31|groupe:4', 'enseignement:50']);
  const systemes = r.lignes.find((l) => l.cle === 'enseignement:50');
  assert.deepEqual([systemes.nom, systemes.nature, systemes.groupe], ['Systèmes', 'CM', 'L2 Info']);
});

test('placement : co-enseignant sur deux lignes ; séance sans salle sur la ligne « sans salle »', () => {
  const c = contexteDe(jeuEssai(), libellesEssai());
  const [cm, , , sansSalle] = jeuEssai().seances;
  assert.deepEqual(regleDe('enseignants').placement(cm, c).lignes, ['enseignant:7', 'enseignant:9']);
  assert.deepEqual(regleDe('salles').placement(sansSalle, c).lignes, [CLE_SANS_SALLE]);
});

test('tri des noms et lignée des groupes, protégée contre une boucle', () => {
  assert.deepEqual(['B12', '', 'b2', null, 'A1'].sort(comparerNoms), ['A1', 'b2', 'B12', '', null]);
  const jeu = jeuEssai();
  const c = contexteDe(jeu, {});
  assert.deepEqual(descendantsDe(c, 1).sort(), [2, 3, 4]);
  assert.deepEqual(ancetresDe(c, 4), [2, 1]);
  jeu.groupes[0].id_groupe_parent = 4;
  const boucle = contexteDe(jeu, {});
  assert.deepEqual(ancetresDe(boucle, 4), [2, 1]);
  assert.deepEqual(descendantsDe(boucle, 1).sort(), [2, 3, 4]);
});

test('campus de la barre : ceux qui ont une salle, par nom', () => {
  assert.deepEqual(campusDesSalles(libellesEssai()), [{ id: 2, nom: 'Centre' }, { id: 1, nom: 'Nord' }]);
  const l = libellesEssai();
  l.campus[3] = { nom: 'Annexe' };
  assert.equal(campusDesSalles(l).length, 2);
  assert.deepEqual(campusDesSalles({}), []);
});
