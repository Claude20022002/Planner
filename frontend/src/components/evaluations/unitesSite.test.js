// Vérifie les références éditables, le catalogue et les filtres communs aux deux vues.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CODES_INITIAUX, nouveauCodeType } from './catalogue.js';
import { dateCivileLocale, filtresNotes, selectionAnnee } from './notesEtudiant.js';
import { deplacerUnite, formaterUnites, metadonneesEpreuve } from './unitesMaquette.js';

test('les types initiaux ont des codes stables et un nouveau type évite les codes déjà pris', () => {
  assert.equal(CODES_INITIAUX.length, 5);
  assert.equal(new Set(CODES_INITIAUX).size, 5);
  assert.equal(nouveauCodeType('Épreuve écrite', [{ code: 'epreuve_ecrite' }]), 'epreuve_ecrite_2');
  assert.equal(nouveauCodeType('مشروع', [{ code: 'type' }]), 'type_2');
});

test('la réorganisation des unités conserve les rattachements de matières', () => {
  const unites = [
    { cle: 'a', libelle: 'Analyse', credits: '3,5', coefficient: '1' },
    { cle: 'b', libelle: 'Projet', credits: '4', coefficient: '2' },
  ];
  const matieres = [{ unite: 'a' }, { unite: 'b' }];
  const triees = deplacerUnite(unites, 1, -1);
  const structure = formaterUnites(triees, matieres);
  assert.deepEqual([...structure.references], [['b', 1], ['a', 2]]);
  assert.equal(structure.unites[1].credits, '3.5');
  assert.equal(deplacerUnite(unites, 1, 1), unites);
  assert.equal(formaterUnites(unites, [{ unite: 'a' }]), null);
  assert.equal(formaterUnites(unites, [...matieres, { unite: 'inconnue' }]), null);
});

test('le type historique garde sa référence et une seconde date exige un rattrapage', () => {
  const epreuve = { id_epreuve: 1, id_type_epreuve: 5, date_epreuve: '2031-11-15', date_rattrapage: '2032-02-15' };
  assert.deepEqual(metadonneesEpreuve(epreuve), { ...epreuve, date_rattrapage: null });
  assert.deepEqual(metadonneesEpreuve({ ...epreuve, regle_rattrapage: { type: 'plafond' } }), epreuve);
});

test('le filtre privilégie l’année active et le semestre en cours, puis accepte toute l’année', () => {
  const ancienne = { id_annee: 7, periodes: [] };
  const periode = { id_periode: 3, date_debut: '2031-09-01', date_fin: '2032-02-01' };
  const active = { id_annee: 8, active: true, periodes: [periode] };
  assert.deepEqual(selectionAnnee([ancienne, active], null, '2032-02-01'), { annee: active, periode });
  assert.deepEqual(selectionAnnee([ancienne, active], '7', '2032-02-01'), { annee: ancienne, periode: undefined });
  assert.deepEqual(filtresNotes(active, periode), { annee: 8, periode: 3 });
  assert.deepEqual(filtresNotes(active), { annee: 8 });
  assert.deepEqual(filtresNotes(null), {});
  assert.equal(dateCivileLocale('2031-11-15', 'fr'), '15 novembre 2031');
});
