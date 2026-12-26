/** QJE-14c : pages du chemin, contrôles avant l'envoi et brouillon de l'onglet. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { avecReponse, erreursDePage, pageDesQuestions, pagesDuChemin, reponsesAEnvoyer } from './repondreQuestionnaire.js';
import { garderBrouillon, lireBrouillon, oublierBrouillon, oublierBrouillons } from './brouillonQuestionnaire.js';

const options = [{ id: 'o1', texte: 'Oui' }, { id: 'o2', texte: 'Non' }];
const questionnaire = {
  sections: [
    { id_section: 1, ordre: 0, titre: 'Participation', suite: 'suivante', id_section_suite: null },
    { id_section: 2, ordre: 1, titre: 'Retour', suite: 'suivante', id_section_suite: null },
    { id_section: 3, ordre: 2, titre: 'Suite', suite: 'envoi', id_section_suite: null },
  ],
  questions: [
    { id_question: 10, ordre: 0, type: 'choix_unique', donnees: { options }, id_section: 1, obligatoire: true, sauts: { o2: { vers: 'section', id_section: 3 } } },
    { id_question: 11, ordre: 1, type: 'numerique', donnees: {}, id_section: 2, obligatoire: true, sauts: {} },
    { id_question: 12, ordre: 2, type: 'reponse_courte', donnees: {}, id_section: 3, obligatoire: false, sauts: {} },
  ],
};
const titres = (reponses) => pagesDuChemin(questionnaire, reponses).map((p) => p.section.titre);

test('une page par section du chemin ; un saut retire la section passée', () => {
  assert.deepEqual(titres({}), ['Participation', 'Retour', 'Suite']);
  assert.deepEqual(titres({ 10: 'o2' }), ['Participation', 'Suite']);
});

test('sans section, une seule page avec toutes les questions', () => {
  const plat = { sections: [], questions: questionnaire.questions.map((q) => ({ ...q, id_section: null, sauts: {} })) };
  const pages = pagesDuChemin(plat, {});
  assert.equal(pages.length, 1);
  assert.equal(pages[0].questions.length, 3);
});

test('une réponse quittée par un saut reste à l’écran mais ne part pas', () => {
  const reponses = { 10: 'o2', 11: '4', 12: 'Merci' };
  assert.deepEqual(reponsesAEnvoyer(questionnaire, reponses), { 10: 'o2', 12: 'Merci' });
  assert.equal(reponses[11], '4');
});

test('les erreurs d’une page distinguent l’oubli et la réponse illisible', () => {
  const [participation, retour, suite] = pagesDuChemin(questionnaire, {});
  assert.deepEqual(erreursDePage(participation, {}), { 10: 'obligatoire' });
  assert.deepEqual(erreursDePage(retour, { 11: '-' }), { 11: 'invalide' });
  assert.deepEqual(erreursDePage(retour, { 11: '3,5' }), {});
  assert.deepEqual(erreursDePage(suite, {}), {});
});

test('vider un champ retire la réponse ; zéro et la page visée sont gardés', () => {
  assert.deepEqual(avecReponse({ 1: 'a' }, 1, ''), {});
  assert.deepEqual(avecReponse({}, 1, 0), { 1: 0 });
  assert.equal(pageDesQuestions(pagesDuChemin(questionnaire, {}), [11]), 1);
  assert.equal(pageDesQuestions(pagesDuChemin(questionnaire, {}), [99]), -1);
});

const fauxStockage = () => {
  const valeurs = new Map();
  return {
    get length() { return valeurs.size; },
    key: (i) => [...valeurs.keys()][i] ?? null,
    getItem: (c) => valeurs.get(c) ?? null,
    setItem: (c, v) => valeurs.set(c, v),
    removeItem: (c) => valeurs.delete(c),
  };
};

test('le brouillon est propre au compte et à la passation, et disparaît à l’envoi', () => {
  const s = fauxStockage();
  garderBrouillon(1, 7, { 10: 'o1' }, s);
  assert.deepEqual(lireBrouillon(1, 7, s), { 10: 'o1' });
  assert.equal(lireBrouillon(2, 7, s), null);
  assert.equal(lireBrouillon(1, 8, s), null);
  oublierBrouillon(1, 7, s);
  assert.equal(lireBrouillon(1, 7, s), null);
});

test('la déconnexion efface tous les brouillons et rien d’autre', () => {
  const s = fauxStockage();
  s.setItem('hp.lang', 'fr');
  garderBrouillon(1, 7, {}, s);
  garderBrouillon(2, 8, {}, s);
  assert.equal(oublierBrouillons(s), 2);
  assert.equal(s.length, 1);
  assert.equal(oublierBrouillons(null), 0);
});

test('un stockage refusé ou un contenu abîmé ne bloque pas la réponse', () => {
  const refuse = { getItem: () => { throw new Error('refusé'); }, setItem: () => { throw new Error('quota'); } };
  assert.equal(lireBrouillon(1, 7, refuse), null);
  assert.doesNotThrow(() => garderBrouillon(1, 7, {}, refuse));
  assert.equal(lireBrouillon(1, 7, { getItem: () => '[1]' }), null);
});
