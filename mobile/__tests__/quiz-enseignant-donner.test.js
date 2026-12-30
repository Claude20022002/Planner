// Rôle : écran Quiz de l'enseignant et « Donner aux étudiants » (MOB-25, lot A) : une seule application sans jeu, quiz en cours, historique et relance, une ou plusieurs classes, direct avec une seule, échec repris sans doublon.
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const { planner } = require('../src/api/client');
const { instantEcole, dansJours } = require('../../shared/dates.js');
const { JEUX, libelle } = require('../../shared/jeux/catalogue.js');
const { fr } = require('../src/enseignant/quiz/textes');
const Quiz = require('../src/app/quiz-enseignant/index').default;
const Donner = require('../src/app/quiz-enseignant/donner/[id]').default;
const Direct = require('../src/app/direct/index').default;

const TX = fr.quizProf;
const erreur = (statut, code) => Object.assign(new Error('refus'), { statut, code });
const CLASSES = [
  { id_cours: 1, id_groupe: 10, nom_cours: 'Réseaux', nom_groupe: 'G1', effectif: 32 },
  { id_cours: 2, id_groupe: 10, nom_cours: 'Systèmes', nom_groupe: 'G1', effectif: 32 },
  { id_cours: 1, id_groupe: 20, nom_cours: 'Réseaux', nom_groupe: 'G2', effectif: 20 },
];
const passation = (id, plus) => ({ id_session: id, id_questionnaire: 5, titre: 'Méthode ABC', code: `CODE${id}`, statut: 'fermee', mode: 'rythme', nature: 'quiz', id_groupe: 10, fermeture: null, copies_rendues: 0, moyenne: null, cree_le: '2026-12-07T09:00:00Z', ...plus });

let banque;
let sessions;
let quiz;
let ouvrir;
beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-12-26T10:00:00Z'), doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  banque = [{ id_questionnaire: 5, titre: 'Méthode ABC', nb_questions: 10, a_relire: 4 }, { id_questionnaire: 6, titre: 'Stocks', nb_questions: 1, a_relire: 0 }];
  sessions = [];
  quiz = { id_questionnaire: 5, titre: 'Méthode ABC', questions: [{ id_question: 1, a_relire: false }] };
  let suivant = 100;
  ouvrir = (idGroupe) => {
    suivant += 1;
    sessions.push(passation(suivant, { statut: 'ouverte', id_groupe: idGroupe, cree_le: '2026-12-26T10:00:00Z' }));
    return Promise.resolve(sessions.at(-1));
  };
  routeur.push.mockClear();
  routeur.replace.mockClear();
  planner.mockReset();
  planner.mockImplementation((chemin, options = {}) => {
    if (options.method === 'POST' && chemin === '/quiz-direct') return Promise.resolve({ id_session: 77, code: 'DIRECT' });
    if (options.method === 'POST' && chemin === '/studio-quiz/questionnaires/5/sessions') return ouvrir(options.body.id_groupe, options.body);
    if (chemin === '/studio-quiz/questionnaires') return Promise.resolve(banque);
    if (chemin === '/studio-quiz/questionnaires/5') return quiz instanceof Error ? Promise.reject(quiz) : Promise.resolve(quiz);
    if (chemin.startsWith('/studio-quiz/sessions')) return Promise.resolve([...sessions]);
    if (chemin === '/enseignants/mes-classes') return Promise.resolve(CLASSES);
    return Promise.reject(erreur(404));
  });
});
afterEach(() => jest.useRealTimers());

const afficher = (Composant, params = {}) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, params);
  return monter(Composant);
};
const toucher = async (rendu, etiquette) => {
  await act(async () => { await bouton(rendu, etiquette).props.onPress(); });
  await act(async () => {});
};
const envois = () => planner.mock.calls.filter(([, o]) => o?.method === 'POST');
const boutons = (rendu) => parRole(rendu, 'button').map((n) => n.props.accessibilityLabel);
const donner = (params) => afficher(Donner, { id: '5', ...params });

describe('écran Quiz', () => {
  test('l’ancienne adresse des quiz et jeux l’ouvre, et aucun jeu n’y paraît', async () => {
    const ancienne = await afficher(Direct);
    expect(ancienne.root.findAll((n) => n.props.href)[0].props.href).toBe('/quiz-enseignant');
    const texte = texteEcrit(await afficher(Quiz));
    for (const jeu of JEUX) expect(texte).not.toContain(libelle(jeu.titre, 'fr'));
    expect(planner.mock.calls.map(([c]) => c)).not.toContain('/jeux');
  });

  test('« Nouveau quiz » propose d’écrire les questions ou l’IA', async () => {
    const rendu = await afficher(Quiz);
    expect(bouton(rendu, TX.avecIa)).toBeUndefined();
    await toucher(rendu, TX.nouveau);
    await toucher(rendu, TX.avecIa);
    expect(routeur.push).toHaveBeenCalledWith('/quiz-enseignant/generer');
    await toucher(rendu, TX.nouveau);
    await toucher(rendu, TX.ecrire);
    expect(texteEcrit(rendu)).toContain(TX.titreQuiz);
  });

  test('tous les quiz, avec leurs questions et ce qui reste à relire ; ni « En cours » ni « Déjà donnés » sans passation', async () => {
    const rendu = await afficher(Quiz);
    expect(boutons(rendu)).toEqual(expect.arrayContaining(['Méthode ABC, 10 questions, dont 4 à relire', 'Stocks, 1 question']));
    expect(texteEcrit(rendu)).toContain(TX.tous);
    expect(texteEcrit(rendu)).not.toContain(TX.enCoursTitre);
    expect(texteEcrit(rendu)).not.toContain(TX.dejaDonnes);
  });

  test('en cours : la classe, les copies sur l’effectif, la fermeture ; un direct ouvre son pilotage', async () => {
    sessions = [
      passation(1, { statut: 'ouverte', copies_rendues: 18, fermeture: '2026-12-28T12:00:00Z' }),
      passation(2, { statut: 'ouverte', mode: 'direct', id_groupe: 20 }),
      passation(3, { statut: 'ouverte', copies_rendues: 5, fermeture: '2026-12-20T12:00:00Z', cree_le: '2026-12-19T09:00:00Z' }),
    ];
    const rendu = await afficher(Quiz);
    const lignes = boutons(rendu);
    expect(lignes.some((l) => /^Méthode ABC, G1, 18 copies sur 32, Ouvert jusqu’au 28 déc\./.test(l))).toBe(true);
    await toucher(rendu, 'Méthode ABC, G2, En direct');
    expect(routeur.push).toHaveBeenLastCalledWith('/direct/quiz/2');
    // Sa date est passée : il est dans l'historique
    expect(lignes).toContain('Méthode ABC, G1, 19 déc., 5 copies');
  });

  test('déjà donnés : du plus récent au plus ancien, copies et réussite ; la ligne ouvre les résultats', async () => {
    sessions = [
      passation(1, { copies_rendues: 26, moyenne: 64 }),
      passation(2, { copies_rendues: 1, moyenne: 72.5, cree_le: '2026-12-14T09:00:00Z', id_groupe: 20 }),
      passation(3, { cree_le: '2025-11-02T09:00:00Z', id_groupe: 99 }),
      passation(4, { nature: 'questionnaire', titre: 'Un questionnaire' }),
    ];
    const rendu = await afficher(Quiz);
    const lignes = boutons(rendu).filter((l) => l.startsWith('Méthode ABC, ') && !l.includes('questions'));
    expect(lignes.map((l) => l.replace(/\s/g, ' '))).toEqual(['Méthode ABC, G2, 14 déc., 1 copie, 72,5 % de réussite', 'Méthode ABC, G1, 7 déc., 26 copies, 64 % de réussite', 'Méthode ABC, 2 nov. 2025, Aucune copie']);
    expect(texteEcrit(rendu)).not.toContain('Un questionnaire');
    await toucher(rendu, lignes[1] ? boutons(rendu).find((l) => l.includes('26 copies')) : '');
    expect(routeur.push).toHaveBeenLastCalledWith('/quiz-enseignant/passation/1');
  });

  test('un direct terminé dit ses participants et sa réussite, ouvre ses résultats et se relance', async () => {
    sessions = [
      passation(1, { mode: 'direct', direct_etape: 'termine', copies_rendues: 24, moyenne: 72 }),
      passation(2, { mode: 'direct', id_groupe: 20, cree_le: '2026-12-06T09:00:00Z' }),
    ];
    const rendu = await afficher(Quiz);
    const lignes = boutons(rendu).map((l) => l.replace(/\s/g, ' '));
    expect(lignes).toEqual(expect.arrayContaining(['Méthode ABC, G1, 7 déc., En direct, 24 participants, 72 % de réussite', 'Méthode ABC, G2, 6 déc., En direct, Aucun participant']));
    expect(texteEcrit(rendu)).not.toContain(TX.aucuneCopieCourt);
    await toucher(rendu, boutons(rendu).find((l) => l.includes('24 participants')));
    expect(routeur.push).toHaveBeenLastCalledWith('/quiz-enseignant/passation/1');
    await toucher(rendu, 'Relancer, Méthode ABC, G1');
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/donner/[id]', params: { id: '5', mode: 'direct', groupe: '10' } });
  });

  test('un quiz archivé garde sa ligne et ses résultats, sans « Relancer »', async () => {
    banque[0].archive = true;
    sessions = [passation(1, { copies_rendues: 2, moyenne: 50 })];
    const rendu = await afficher(Quiz);
    expect(texteEcrit(rendu)).toContain('2 copies');
    expect(texteEcrit(rendu)).not.toContain(TX.relancer);
  });

  test('l’historique se montre dix lignes à la fois', async () => {
    sessions = Array.from({ length: 12 }, (_, i) => passation(i + 1));
    const rendu = await afficher(Quiz);
    const relances = () => boutons(rendu).filter((l) => l.startsWith(TX.relancer)).length;
    expect(relances()).toBe(10);
    await toucher(rendu, `${TX.suivants}, ${TX.dejaDonnes}`);
    expect(relances()).toBe(12);
  });
});

describe('donner aux étudiants', () => {
  test('rien n’est choisi d’avance ; la raison est écrite sous le bouton', async () => {
    const rendu = await donner();
    expect(texteEcrit(rendu)).toContain(TX.classeManquante);
    // Deux cours du même groupe : une seule ligne, le serveur ne connaît que le groupe
    expect(parRole(rendu, 'checkbox').map((n) => n.props.accessibilityLabel)).toEqual(['Réseaux, Systèmes, G1', 'Réseaux, G2']);
    await toucher(rendu, 'Réseaux, G2');
    expect(texteEcrit(rendu)).toContain(TX.modeManquant);
  });

  test('à faire seul, une classe et une date : une passation fermée à 23 h 59, puis son code', async () => {
    const rendu = await donner();
    await toucher(rendu, 'Réseaux, G2');
    await toucher(rendu, `${TX.modes.seul}, ${TX.modes.seulAide}`);
    const jour = dansJours(2);
    await act(async () => rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && n.props.libelle === TX.aRendre)[0].props.onChoisir(jour));
    await toucher(rendu, TX.donnerLe);
    expect(envois()).toEqual([['/studio-quiz/questionnaires/5/sessions', { method: 'POST', body: { id_groupe: 20, fermeture: instantEcole(jour, '23:59').toISOString() } }]]);
    expect(routeur.replace).toHaveBeenCalledWith('/quiz-enseignant/passation/101');
  });

  test('à faire seul, deux classes : une passation chacune, sans date, et les deux codes', async () => {
    const rendu = await donner({ mode: 'seul' });
    await toucher(rendu, 'Réseaux, Systèmes, G1');
    await toucher(rendu, 'Réseaux, G2');
    await toucher(rendu, TX.donnerLe);
    expect(envois().map(([, o]) => o.body)).toEqual([{ id_groupe: 10 }, { id_groupe: 20 }]);
    expect(texteEcrit(rendu)).toContain('Quiz donné à 2 classes.');
    expect(texteEcrit(rendu)).toContain('CODE101');
    expect(texteEcrit(rendu)).toContain('CODE102');
    expect(bouton(rendu, TX.donnerLe)).toBeUndefined();
    expect(routeur.replace).not.toHaveBeenCalled();
  });

  test('en direct : une seule classe, puis le pilotage', async () => {
    const rendu = await donner({ mode: 'seul' });
    await toucher(rendu, 'Réseaux, Systèmes, G1');
    await toucher(rendu, 'Réseaux, G2');
    await toucher(rendu, `${TX.modes.direct}, ${TX.modes.directAide}`);
    expect(texteEcrit(rendu)).toContain(TX.uneSeuleClasse);
    expect(texteEcrit(rendu)).not.toContain(TX.aRendre);
    await toucher(rendu, 'Réseaux, G2');
    await toucher(rendu, TX.donnerLe);
    expect(envois()).toEqual([['/quiz-direct', { method: 'POST', body: { id_questionnaire: 5, id_groupe: 10 } }]]);
    expect(routeur.replace).toHaveBeenCalledWith('/direct/quiz/77');
  });

  test('en direct, choisir une autre classe remplace la première', async () => {
    const rendu = await donner({ mode: 'direct', groupe: '10' });
    await toucher(rendu, 'Réseaux, G2');
    expect(parRole(rendu, 'checkbox').map((n) => n.props.accessibilityState.checked)).toEqual([false, true]);
  });

  test('relance : même classe, même mode, nouvelle passation, l’ancienne intacte', async () => {
    sessions = [passation(1, { copies_rendues: 26, moyenne: 64 })];
    const rendu = await donner({ mode: 'seul', groupe: '10' });
    expect(parRole(rendu, 'checkbox').map((n) => n.props.accessibilityState.checked)).toEqual([true, false]);
    expect(parRole(rendu, 'radio').map((n) => n.props.accessibilityState.checked)).toEqual([false, true]);
    await toucher(rendu, TX.donnerLe);
    expect(envois()).toHaveLength(1);
    expect(routeur.replace).toHaveBeenCalledWith('/quiz-enseignant/passation/101');
    expect(sessions[0]).toEqual(passation(1, { copies_rendues: 26, moyenne: 64 }));
  });

  test('une classe sur deux échoue : la première garde son code, la seconde se reprend seule', async () => {
    const normale = ouvrir;
    ouvrir = (id) => (id === 20 ? Promise.reject(erreur(500)) : normale(id));
    const rendu = await donner({ mode: 'seul' });
    await toucher(rendu, 'Réseaux, Systèmes, G1');
    await toucher(rendu, 'Réseaux, G2');
    await toucher(rendu, TX.donnerLe);
    expect(texteEcrit(rendu)).toContain('CODE101');
    expect(texteEcrit(rendu)).toContain(`G2. ${TX.donnerEchec}`);
    ouvrir = normale;
    await toucher(rendu, TX.donnerLe);
    expect(envois().map(([, o]) => o.body.id_groupe)).toEqual([10, 20, 20]);
    expect(texteEcrit(rendu)).toContain('Quiz donné à 2 classes.');
  });

  test('réponse perdue mais arrivée : le nouvel essai la retrouve, sans second envoi', async () => {
    sessions = [passation(1, { statut: 'ouverte', id_groupe: 20 })];
    const normale = ouvrir;
    ouvrir = async (id) => { await normale(id); throw erreur(0, 'RESEAU'); };
    const rendu = await donner({ mode: 'seul', groupe: '20' });
    await toucher(rendu, TX.donnerLe);
    expect(texteEcrit(rendu)).toContain(TX.donnerPerdu);
    await toucher(rendu, TX.donnerLe);
    expect(envois()).toHaveLength(1);
    // La nouvelle, pas celle que la classe avait déjà
    expect(routeur.replace).toHaveBeenCalledWith('/quiz-enseignant/passation/101');
  });

  test('questions de l’IA non relues : rien à choisir, la raison et les questions', async () => {
    quiz.questions[0].a_relire = true;
    const rendu = await donner({ mode: 'seul', groupe: '10' });
    expect(texteEcrit(rendu)).toContain(TX.nonPret.relireUn);
    expect(bouton(rendu, TX.donnerLe)).toBeUndefined();
    await toucher(rendu, TX.voirQuestions);
    expect(routeur.push).toHaveBeenCalledWith({ pathname: '/quiz-enseignant/[id]', params: { id: '5', groupe: '10' } });
  });

  test('refus de relecture par le serveur : le quiz se relit et le dit', async () => {
    ouvrir = () => { quiz = { ...quiz, questions: [{ a_relire: true }, { a_relire: true }] }; return Promise.reject(erreur(409, 'QUESTIONS_A_RELIRE')); };
    const rendu = await donner({ mode: 'seul', groupe: '10' });
    await toucher(rendu, TX.donnerLe);
    expect(texteEcrit(rendu)).toContain(TX.nonPret.relirePlus.replace('{{n}}', '2'));
  });

  test('quiz supprimé depuis : la phrase, sans formulaire', async () => {
    quiz = erreur(404);
    const rendu = await donner({ mode: 'seul', groupe: '10' });
    expect(texteEcrit(rendu)).toContain(TX.quizIntrouvable);
    expect(bouton(rendu, TX.donnerLe)).toBeUndefined();
  });
});
