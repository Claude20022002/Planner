/**
 * Aperçu local (QJE-14b, § 8) : suite, sauts, envoi, hors chemin, obligatoires, quiz séquentiel.
 * Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vueEtudiant } from '../../../../../shared/quiz/studio/vueEtudiant.js';
import { allerApercu, envoyerApercu, etatInitialApercu, projectionApercu, questionDuChemin, repondreApercu } from './apercuEditeur.js';

const s = (id, ordre, titre, suite = 'suivante', id_section_suite = null) => ({ id_section: id, ordre, titre, suite, id_section_suite });
const q = (id, ordre, id_section, extra = {}) => ({ id_question: id, ordre, id_section, enonce: `Q${id}`, type: 'numerique', obligatoire: false, sauts: {}, ...extra });

const questionnaire = {
  nature: 'questionnaire',
  sections: [s(1, 0, 'Participation'), s(2, 1, 'Retour'), s(3, 2, 'Suite')],
  questions: [
    q(10, 0, 1, { type: 'choix_unique', obligatoire: true, sauts: { o2: { vers: 'section', id_section: 3 } }, donnees: { options: [{ id: 'o1', texte: 'Oui' }, { id: 'o2', texte: 'Non' }] } }),
    q(11, 1, 2, { type: 'echelle_lineaire', obligatoire: true }),
    q(12, 2, 3, { type: 'liste_deroulante', sauts: { o2: { vers: 'envoi' } }, donnees: { options: [{ id: 'o1', texte: 'A' }, { id: 'o2', texte: 'B' }] } }),
  ],
};

test('suite par défaut : sans réponse, le chemin suit les sections dans l’ordre', () => {
  const proj = projectionApercu({ ...questionnaire, reponses: {} });
  assert.deepEqual(proj.chemin, [10, 11, 12]);
  assert.deepEqual(proj.dehors, []);
});

test('saut de choix unique : « Non » saute la section suivante', () => {
  const proj = projectionApercu({ ...questionnaire, reponses: { 10: 'o2' } });
  assert.deepEqual(proj.chemin, [10, 12]);
  assert.deepEqual(proj.dehors, [11]);
});

test('saut de liste : une option peut envoyer tout de suite', () => {
  const avecSaut = {
    ...questionnaire,
    questions: questionnaire.questions.map((x) => (x.id_question === 10 ? { ...x, sauts: {} } : x)),
  };
  const proj = projectionApercu({ ...avecSaut, reponses: { 10: 'o1', 12: 'o2' } });
  assert.deepEqual(proj.chemin, [10, 11, 12]);
  const apres = projectionApercu({
    nature: 'questionnaire',
    sections: [s(1, 0, 'A'), s(2, 1, 'B')],
    questions: [
      q(1, 0, 1, { type: 'liste_deroulante', sauts: { b: { vers: 'envoi' } } }),
      q(2, 1, 2),
    ],
    reponses: { 1: 'b' },
  });
  assert.deepEqual(apres.chemin, [1]);
  assert.deepEqual(apres.dehors, [2]);
});

test('envoi : la suite « envoi » arrête le chemin', () => {
  const proj = projectionApercu({
    nature: 'questionnaire',
    sections: [s(1, 0, 'A', 'envoi'), s(2, 1, 'B')],
    questions: [q(1, 0, 1), q(2, 1, 2)],
    reponses: {},
  });
  assert.deepEqual(proj.chemin, [1]);
  assert.deepEqual(proj.dehors, [2]);
});

test('modification d’une réponse : les réponses hors chemin sont retirées', () => {
  const contexte = questionnaire;
  let etat = etatInitialApercu();
  etat = repondreApercu(etat, 10, 'o1', contexte);
  etat = repondreApercu(etat, 11, 4, contexte);
  assert.equal(etat.reponses['11'], 4);
  etat = repondreApercu(etat, 10, 'o2', contexte);
  assert.equal(etat.reponses['10'], 'o2');
  assert.equal(etat.reponses['11'], undefined);
  const proj = projectionApercu({ ...contexte, reponses: etat.reponses });
  assert.deepEqual(proj.chemin, [10, 12]);
});

test('obligatoire du chemin seulement : une question sautée n’empêche pas l’envoi', () => {
  const contexte = questionnaire;
  let etat = etatInitialApercu();
  etat = repondreApercu(etat, 10, 'o2', contexte);
  etat = envoyerApercu(etat, contexte);
  assert.equal(etat.envoye, true);
  assert.deepEqual(etat.manquants, []);
  etat = etatInitialApercu();
  etat = repondreApercu(etat, 10, 'o1', contexte);
  etat = envoyerApercu(etat, contexte);
  assert.equal(etat.envoye, false);
  assert.deepEqual(etat.manquants, [11]);
});

test('projection du quiz noté : ordre séquentiel, sans saut', () => {
  const quiz = {
    nature: 'quiz',
    sections: [s(1, 0, 'A'), s(2, 1, 'B')],
    questions: [q(2, 1, 2), q(1, 0, 1, { type: 'choix_unique', sauts: { o2: { vers: 'section', id_section: 2 } } })],
  };
  const proj = projectionApercu({ ...quiz, reponses: { 1: 'o2' } });
  assert.deepEqual(proj.chemin, [1, 2]);
  assert.deepEqual(proj.dehors, []);
  const etat = allerApercu(etatInitialApercu(), 1, proj);
  assert.equal(questionDuChemin(proj, quiz.questions, etat.index).id_question, 2);
});

test('aperçu : une question d’éditeur n’a pas d’options en tête ; la vue étudiant les expose', () => {
  const question = {
    id_question: 1,
    type: 'choix_unique',
    enonce: 'As-tu participe ?',
    donnees: { options: [{ id: 'o1', texte: 'Oui' }, { id: 'o2', texte: 'Non' }] },
  };
  assert.equal(question.options, undefined);
  assert.throws(() => question.options.map((o) => o.id), { name: 'TypeError', message: /reading 'map'|Cannot read properties of undefined/ });
  const vue = vueEtudiant(question);
  assert.deepEqual(
    vue.options.map((o) => o.texte),
    ['Oui', 'Non'],
  );
});
