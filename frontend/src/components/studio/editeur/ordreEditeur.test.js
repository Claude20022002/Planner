/**
 * Ordre de l'éditeur (QJE-14b, § 8) : ordre global, sections, gestes, refus.
 * Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appliquerGeste,
  carteDesSections,
  cibleSautFautive,
  conserverOrdreSiRefus,
  deplacerQuestion,
  deplacerSection,
  destinationAltQuestion,
  destinationsQuestion,
  grouperParSection,
  ordreGlobal,
} from './ordreEditeur.js';

const q = (id, ordre, id_section = null) => ({ id_question: id, ordre, id_section, enonce: `Q${id}` });
const s = (id, ordre, titre) => ({ id_section: id, ordre, titre });

test('ordre global complet : les identifiants suivent le champ ordre', () => {
  assert.deepEqual(ordreGlobal([q(3, 2), q(1, 0), q(2, 1)]), [1, 2, 3]);
});

test('regroupement par section : chaque section garde ses questions dans l’ordre global', () => {
  const groupes = grouperParSection([s(20, 1, 'B'), s(10, 0, 'A')], [q(1, 0, 10), q(3, 2, 20), q(2, 1, 10)]);
  assert.deepEqual(
    groupes.map((g) => [g.id_section, g.questions.map((x) => x.id_question)]),
    [
      [10, [1, 2]],
      [20, [3]],
    ]
  );
});

test('section implicite : sans section, toutes les questions forment un seul bloc', () => {
  const groupes = grouperParSection([], [q(2, 1), q(1, 0)]);
  assert.equal(groupes.length, 1);
  assert.equal(groupes[0].implicite, true);
  assert.equal(groupes[0].id_section, null);
  assert.deepEqual(
    groupes[0].questions.map((x) => x.id_question),
    [1, 2]
  );
  assert.deepEqual(carteDesSections([q(1, 0), q(2, 1)]), { 1: null, 2: null });
});

test('même déplacement quel que soit le geste : glisser, menu et Alt produisent le même ordre', () => {
  const etat = { questions: [q(1, 0, 10), q(2, 1, 10), q(3, 2, 20)], sections: [s(10, 0, 'A'), s(20, 1, 'B')] };
  const menu = appliquerGeste(etat, { id: 1, idSectionCible: 20, indexCible: 0, origine: 'menu' });
  const glisser = appliquerGeste(etat, { id: 1, idSectionCible: 20, indexCible: 0, origine: 'glisser' });
  const clavier = appliquerGeste(etat, { id: 1, sens: 1, origine: 'clavier' });
  const encore = appliquerGeste({ questions: clavier.questions, sections: etat.sections }, { id: 1, sens: 1, origine: 'clavier' });
  assert.equal(menu.ok, true);
  assert.deepEqual(menu.ids, glisser.ids);
  assert.deepEqual(menu.sections, glisser.sections);
  assert.deepEqual(menu.ids, [2, 1, 3]);
  assert.deepEqual(encore.ids, [2, 1, 3]);
  assert.equal(encore.sections['1'], 20);
  const alt = destinationAltQuestion({ ...etat, idQuestion: 2, sens: 1 });
  assert.deepEqual(alt, { ok: true, idSectionCible: 20, indexCible: 0 });
});

test('blocage de cible : une place hors bornes ou une section inconnue est refusée', () => {
  const etat = { questions: [q(1, 0, 10), q(2, 1, 10)], sections: [s(10, 0, 'A')] };
  assert.deepEqual(deplacerQuestion({ ...etat, idQuestion: 1, idSectionCible: 10, indexCible: 9 }), { ok: false, code: 'cible' });
  assert.deepEqual(deplacerQuestion({ ...etat, idQuestion: 1, idSectionCible: 99, indexCible: 0 }), { ok: false, code: 'cible' });
  assert.deepEqual(destinationAltQuestion({ ...etat, idQuestion: 1, sens: -1 }), { ok: false, code: 'cible' });
  assert.deepEqual(deplacerSection({ ...etat, idSection: 10, indexCible: 0 }), { ok: false, code: 'cible' });
  assert.equal(destinationsQuestion({ ...etat, idQuestion: 1 }).some((d) => d.indexCible === 0 && d.idSectionCible === 10), false);
});

test('ordre conservé en cas de refus : l’état confirmé est rendu tel quel', () => {
  const confirme = { questions: [q(2, 1, 10), q(1, 0, 10)], sections: [s(10, 0, 'A')] };
  const rendu = conserverOrdreSiRefus(confirme);
  assert.deepEqual(
    rendu.questions.map((x) => x.id_question),
    [1, 2]
  );
  assert.deepEqual(
    rendu.sections.map((x) => x.id_section),
    [10]
  );
});

test('déplacer une section : l’ordre des sections change et les questions suivent leur section', () => {
  const r = deplacerSection({
    sections: [s(10, 0, 'A'), s(20, 1, 'B')],
    questions: [q(1, 0, 10), q(2, 1, 20)],
    idSection: 20,
    indexCible: 0,
  });
  assert.equal(r.ok, true);
  assert.deepEqual(r.idsSections, [20, 10]);
  assert.deepEqual(r.ids, [2, 1]);
});

test('cible fautive d’un saut : sur l’ordre refusé, la question et la section visée sont nommées', () => {
  const sections = [s(10, 0, 'Participation'), s(20, 1, 'Suite')];
  const questions = [
    { ...q(1, 0, 20), type: 'choix_unique', sauts: { o2: { vers: 'section', id_section: 20 } } },
    q(2, 1, 20),
  ];
  assert.deepEqual(cibleSautFautive({ questions, sections }), { genre: 'saut', question: 'Q1', titre: 'Suite' });
});

test('cible fautive d’une suite : la section d’origine et la section visée sont nommées', () => {
  const sections = [
    { ...s(20, 0, 'Suite'), suite: 'suivante' },
    { ...s(10, 1, 'Participation'), suite: 'section', id_section_suite: 20 },
  ];
  assert.deepEqual(cibleSautFautive({ questions: [], sections }), { genre: 'suite', section: 'Participation', titre: 'Suite' });
});
