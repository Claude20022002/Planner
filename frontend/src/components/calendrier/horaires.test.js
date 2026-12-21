/** Vérifie les regroupements de l'aperçu des horaires (EDT-02) : conflits par séance à déplacer, séances par jour. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { parJour, parSeance } from './horaires.js';

const occ = (id, source = 'seance') => ({ id, source, libelle: `S${id}` });

test('les conflits d’une même séance à déplacer forment un seul groupe, avec la séance et la marque « gardé »', () => {
  const groupes = parSeance([
    { date: '2027-07-07', regle: 'groupe', a_deplacer: 2, occupations: [occ(1), occ(2)], garde: { justification: 'x' } },
    { date: '2027-07-07', regle: 'salle', a_deplacer: 2, occupations: [occ(1), occ(2)], garde: { justification: 'x' } },
    { date: '2027-07-08', regle: 'enseignant', a_deplacer: 5, occupations: [occ(4), occ(5)] },
  ]);
  assert.deepEqual(groupes.map((g) => [g.id, g.conflits.length]), [[2, 2], [5, 1]]);
  assert.equal(groupes[0].seance.libelle, 'S2');
  assert.deepEqual(groupes[0].garde, { justification: 'x' });
});

test('un conflit sans séance à déplacer garde son propre groupe', () => {
  const groupes = parSeance([
    { date: '2027-07-07', regle: 'salle', a_deplacer: null, occupations: [occ(1, 'reservation'), occ(2, 'epreuve')] },
    { date: '2027-07-07', regle: 'salle', a_deplacer: null, occupations: [occ(3, 'reservation'), occ(4, 'epreuve')] },
  ]);
  assert.equal(groupes.length, 2);
  assert.equal(groupes[0].id, null);
  assert.notEqual(groupes[0].cle, groupes[1].cle);
});

test('les séances se rangent par jour, dans l’ordre reçu', () => {
  const jours = parJour([{ date: 'a', id: 1 }, { date: 'b', id: 2 }, { date: 'a', id: 3 }]);
  assert.deepEqual(jours.map(([d, s]) => [d, s.map((x) => x.id)]), [['a', [1, 3]], ['b', [2]]]);
});
