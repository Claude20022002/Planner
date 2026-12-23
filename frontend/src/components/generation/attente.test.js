/**
 * Calculs de l'écran d'attente d'une génération (EDT-11) : étapes, avancée, durées, solution.
 * Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceeEtape, duree, etapeDe, etatsDesEtapes, resteCalcul, solutionDe } from './attente.js';
import textesFr from '../../i18n/attenteGeneration.fr.js';
import textesAr from '../../i18n/attenteGeneration.ar.js';
import textesEn from '../../i18n/attenteGeneration.en.js';

// Un `t` réduit à l'interpolation de react-i18next, sur les textes réels d'une langue
const traduction = (textes) => (cle, valeurs) =>
    textes[cle.replace('attenteGeneration.', '')].replace(/\{\{(\w+)\}\}/g, (_, nom) => valeurs[nom]);

const enCalcul = (suivi) => ({ progress: 30, config: { etape: 'calcul', suivi } });

test("l'étape vient du serveur, sinon de l'avancement d'une génération d'avant R-4", () => {
    assert.equal(etapeDe({ config: { etape: 'placement' }, progress: 5 }), 'placement');
    assert.equal(etapeDe({ progress: 5 }), 'preparation');
    assert.equal(etapeDe({ progress: 40 }), 'calcul');
    assert.equal(etapeDe({ progress: 80 }), 'placement');
    assert.equal(etapeDe({ config: { etape: 'inconnue' }, progress: 0 }), 'preparation');
});

test('chaque étape est terminée, en cours ou à venir', () => {
    const etats = (etape) => etatsDesEtapes(etape).map((e) => e.etat);
    assert.deepEqual(etats('preparation'), ['current', 'todo', 'todo']);
    assert.deepEqual(etats('calcul'), ['done', 'current', 'todo']);
    assert.deepEqual(etats('placement'), ['done', 'done', 'current']);
});

test("l'avancée du calcul suit les secondes sur la durée maximale, plafonnée à 1", () => {
    assert.equal(avanceeEtape(enCalcul({ secondes: 50, duree_max_s: 200 })), 0.25);
    assert.equal(avanceeEtape(enCalcul({ secondes: 230, duree_max_s: 200 })), 1);
    assert.equal(avanceeEtape(enCalcul(undefined)), null);
});

test("l'avancée du placement suit le pourcentage du serveur ; la préparation n'en a pas", () => {
    assert.equal(avanceeEtape({ progress: 75, config: { etape: 'placement' } }), 0);
    assert.equal(avanceeEtape({ progress: 98, config: { etape: 'placement' } }), 1);
    assert.equal(avanceeEtape({ progress: 5, config: { etape: 'preparation' } }), null);
});

test('le reste du calcul ne devient jamais négatif', () => {
    assert.equal(resteCalcul(enCalcul({ secondes: 72, duree_max_s: 227 })), 155);
    assert.equal(resteCalcul(enCalcul({ secondes: 240, duree_max_s: 227 })), 0);
    assert.equal(resteCalcul(enCalcul({ placees: 3, a_placer: 4 })), null);
});

test("la solution n'apparaît que quand le moteur en a une", () => {
    assert.deepEqual(solutionDe(enCalcul({ placees: 382, a_placer: 412, secondes: 4, duree_max_s: 227 })), { placees: 382, total: 412 });
    assert.equal(solutionDe(enCalcul({ secondes: 4, duree_max_s: 227 })), null);
    assert.equal(solutionDe({ config: {} }), null);
});

test('la durée se lit en secondes, puis en minutes et secondes', () => {
    const t = traduction(textesFr);
    assert.equal(duree(42.9, t), '42 s');
    assert.equal(duree(65, t), '1 min 05 s');
    assert.equal(duree(-3, t), '0 s');
});

test("les unités de la durée suivent la langue : pas de « min » ni de « s » en arabe", () => {
    const t = traduction(textesAr);
    assert.equal(duree(42, t), '42 ث');
    assert.equal(duree(235, t), '3 د 55 ث');
});

test('la portée de la zone (période et filières) est traduite dans les trois langues', () => {
    for (const textes of [textesFr, textesEn, textesAr]) {
        const t = traduction(textes);
        assert.equal(t('attenteGeneration.scope', { periode: '2026-2027 · S2', filieres: 'L1, L2' }), '2026-2027 · S2 · L1, L2');
    }
});
