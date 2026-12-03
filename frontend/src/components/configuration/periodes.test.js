/** Vérifie la période proposée au contrôle de place : en cours, sinon la suivante, parmi les années actives. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { nomDePeriode, periodeProposee, periodesActives } from './periodes.js';

const annees = [
    { libelle: '2025-2026', active: false, periodes: [{ id_periode: 1, code: 'S2', date_debut: '2026-12-01', date_fin: '2027-01-30' }] },
    {
        libelle: '2026-2027',
        active: true,
        periodes: [
            { id_periode: 3, code: 'S2', date_debut: '2027-03-01', date_fin: '2027-05-22' },
            { id_periode: 2, code: 'S1', date_debut: '2026-09-15', date_fin: '2027-01-23' },
            { id_periode: 4, code: 'R', date_debut: '2027-02-01', date_fin: '2027-02-20' },
        ],
    },
];

test('la période qui contient le jour de l’école', () => {
    assert.equal(periodeProposee(annees, '2026-11-28').id_periode, 2);
    assert.equal(periodeProposee(annees, '2027-01-23').id_periode, 2);
});

test('sinon la période qui commence le plus tôt après, même si la liste n’est pas dans l’ordre', () => {
    assert.equal(periodeProposee(annees, '2027-01-25').id_periode, 4);
    assert.equal(periodeProposee(annees, '2027-02-25').id_periode, 3);
});

test('une année inactive est écartée, et sans période ni jour : aucune', () => {
    assert.equal(periodesActives(annees).some((p) => p.id_periode === 1), false);
    assert.equal(periodeProposee(annees, '2027-06-01'), null);
    assert.equal(periodeProposee([], '2026-11-28'), null);
    assert.equal(periodeProposee(annees, undefined), null);
});

test('nom d’une période, avec son année', () => {
    assert.equal(nomDePeriode(periodeProposee(annees, '2026-11-28')), 'S1 · 2026-2027');
    assert.equal(nomDePeriode(null), '');
});
