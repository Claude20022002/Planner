// Rôle : une seule place pour chaque action chez l'enseignant (MOB-25, avenant du 27 déc.) : pas de bouton « Créer » sur la page d'une classe, un quiz jamais listé deux fois, un seul bouton d'ajout à la fois, et la classe qui suit jusqu'à « Donner aux étudiants ».
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('../src/classes/choix', () => ({ choisirPieceAnnonce: jest.fn(async () => null), choisirFichiersSupports: jest.fn(async () => []) }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const { planner } = require('../src/api/client');
const { fr } = require('../src/enseignant/quiz/textes');
const UneClasse = require('../src/app/classes/[classe]/index').default;
const Supports = require('../src/app/classes/[classe]/supports').default;
const Quiz = require('../src/app/quiz-enseignant/index').default;
const UnQuiz = require('../src/app/quiz-enseignant/[id]').default;
const Generer = require('../src/app/quiz-enseignant/generer').default;
const Donner = require('../src/app/quiz-enseignant/donner/[id]').default;
const Formulaires = require('../src/app/formulaires/index').default;
const Sondages = require('../src/app/formulaires/[classe]').default;

const { fr: frSondages } = require('../src/enseignant/formulaires/textes');

const TX = fr.quizProf;
const TS = frSondages.formulairesProf;
const TC = require('../src/classes/textes').fr.classes;
const refus = (statut) => Object.assign(new Error('refus'), { statut });

let sondages;
let passations;
let sections;
beforeEach(() => {
  sections = [];
  passations = [{ id_session: 1, id_questionnaire: 5, titre: 'Prêt', statut: 'fermee', mode: 'rythme', id_groupe: 20, copies_rendues: 2, cree_le: '2026-12-01T09:00:00Z' }];
  sondages = { actif: true, gere: true, sondages: [] };
  routeur.push.mockClear();
  routeur.replace.mockClear();
  planner.mockReset();
  planner.mockImplementation((chemin, options = {}) => {
    if (options.method === 'POST' && chemin === '/studio-quiz/questionnaires') return Promise.resolve({ id_questionnaire: 9 });
    if (chemin === '/studio-quiz/ia') return Promise.resolve({ texte: true, restantes: { quiz: 3 }, nombre_max: 20 });
    if (chemin.startsWith('/studio-quiz/ia/generations')) return Promise.resolve({ id_questionnaire: 9 });
    if (/^\/classes\/.*\/supports$/.test(chemin)) return Promise.resolve({ classe: { nom_cours: 'Algèbre', nom_groupe: 'G1' }, sections });
    if (chemin === '/annonces/cibles') return Promise.resolve({ publics: ['etudiants'], groupes: [{ id: 10, nom: 'G1' }] });
    if (options.method === 'POST' && chemin.endsWith('/sondages')) return Promise.resolve({ id_sondage: 1 });
    if (chemin.endsWith('/sondages')) return Promise.resolve(sondages);
    if (chemin === '/studio-quiz/questionnaires') return Promise.resolve([{ id_questionnaire: 5, titre: 'Prêt', nb_questions: 3, a_relire: 0 }, { id_questionnaire: 6, titre: 'À relire', nb_questions: 3, a_relire: 2 }]);
    if (chemin.startsWith('/studio-quiz/questionnaires/')) return Promise.resolve({ id_questionnaire: 9, titre: 'Neuf', questions: [{ id_question: 1, type: 'choix_unique', enonce: 'Q', a_relire: false, contenu: {} }] });
    if (chemin.startsWith('/studio-quiz/sessions')) return Promise.resolve(passations);
    if (chemin === '/enseignants/mes-classes') return Promise.resolve([{ id_cours: 2, id_groupe: 10, nom_cours: 'Algèbre', nom_groupe: 'G1' }, { id_cours: 2, id_groupe: 20, nom_cours: 'Algèbre', nom_groupe: 'G2' }]);
    return Promise.reject(refus(404));
  });
});

const afficher = (Composant, params = {}) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, params);
  return monter(Composant);
};
const toucher = async (rendu, libelle) => {
  await act(async () => { await bouton(rendu, libelle).props.onPress(); });
  await act(async () => {});
};
const boutons = (rendu) => parRole(rendu, 'button').map((n) => n.props.accessibilityLabel);

describe('la page de la classe', () => {
  test('aucun bouton « Créer » : seulement ses parties, dont le quiz, avec ceux de cette classe', async () => {
    passations = [
      { id_session: 1, id_questionnaire: 5, titre: 'Prêt', statut: 'fermee', mode: 'rythme', id_groupe: 10, copies_rendues: 2, cree_le: '2026-12-01T09:00:00Z' },
      { id_session: 2, id_questionnaire: 6, titre: 'Ailleurs', statut: 'fermee', mode: 'rythme', id_groupe: 20, copies_rendues: 2, cree_le: '2026-12-01T09:00:00Z' },
    ];
    const rendu = await afficher(UneClasse, { classe: '2-10' });
    expect(boutons(rendu).some((l) => /créer/i.test(l))).toBe(false);
    expect(boutons(rendu)).toContain('Quiz, 1');
    await toucher(rendu, 'Quiz, 1');
    expect(routeur.push).toHaveBeenLastCalledWith('/quiz-enseignant?groupe=10');
  });
});

describe('les supports déposés', () => {
  test('une seule action pleine, « Déposer un support », qui ouvre son écran ; les sections se gèrent dans « Par section »', async () => {
    const vide = await afficher(Supports, { classe: '2-10' });
    expect(boutons(vide)).toContain(TC.deposerSupport);
    expect(boutons(vide)).not.toContain(TC.creerSections);
    await toucher(vide, TC.parSection);
    expect(boutons(vide)).toEqual(expect.arrayContaining([TC.nouvelleSection, TC.creerSections]));

    sections = [{ id_section: 1, titre: 'Cours', visible: true, supports: [] }];
    const rendu = await afficher(Supports, { classe: '2-10' });
    await toucher(rendu, TC.parSection);
    expect(boutons(rendu)).not.toContain(TC.creerSections);
    await toucher(rendu, TC.deposerSupport);
    expect(routeur.push).toHaveBeenLastCalledWith('/classes/2-10/deposer');
  });

  test('par date, le plus récent en haut, avec le descriptif, la section et l’état', async () => {
    const ligne = (id, titre, createdAt, plus) => ({ id_support: id, type: 'document', titre, createdAt, visible: true, description: null, ...plus });
    sections = [
      { id_section: 1, titre: 'Cours', visible: true, supports: [ligne(1, 'Chapitre 1', '2026-09-10T10:00:00Z')] },
      { id_section: 2, titre: 'TD', visible: true, supports: [ligne(2, 'Exercices', new Date().toISOString(), { visible: false, description: 'Pour jeudi.' })] },
    ];
    const texte = texteEcrit(await afficher(Supports, { classe: '2-10' }));
    const places = ['Aujourd’hui', 'Exercices', 'Pour jeudi.', 'TD, Brouillon', '10 septembre', 'Chapitre 1', 'Cours, Publié'].map((mot) => texte.indexOf(mot));
    expect(places).not.toContain(-1);
    expect(places).toEqual([...places].sort((a, b) => a - b));
  });
});

describe('un quiz pour cette classe', () => {
  test('l’écran dit la classe ; ce qui a été donné ailleurs n’y paraît pas', async () => {
    const texte = texteEcrit(await afficher(Quiz, { groupe: '10' }));
    expect(texte).toContain('Pour G1');
    expect(texte).toContain(TX.prendre);
    expect(texte).not.toContain(TX.dejaDonnes);
    const sansClasse = texteEcrit(await afficher(Quiz));
    expect(sansClasse).toContain(TX.dejaDonnes);
    expect(sansClasse).not.toContain('Pour G1');
  });

  test('ce que la classe a reçu passe devant, avec « Relancer », et n’est pas répété dans les quiz prêts', async () => {
    passations = [{ ...passations[0], id_groupe: 10 }];
    const rendu = await afficher(Quiz, { groupe: '10' });
    const texte = texteEcrit(rendu);
    expect(texte.indexOf(TX.dejaDonnes)).toBeGreaterThan(-1);
    expect(texte.indexOf(TX.dejaDonnes)).toBeLessThan(texte.indexOf(TX.prendre));
    expect(boutons(rendu).filter((l) => l?.startsWith('Prêt'))).toHaveLength(1);
    expect(boutons(rendu).filter((l) => l?.startsWith(TX.relancer))).toHaveLength(1);
    // Dans Quiz, la banque reste entière
    expect(boutons(await afficher(Quiz)).filter((l) => l?.startsWith('Prêt'))).toHaveLength(2);
  });

  test('déjà prêt : il s’ouvre sur « Donner » ; à relire : sur ses questions ; la classe suit', async () => {
    const rendu = await afficher(Quiz, { groupe: '10' });
    const lignes = parRole(rendu, 'button').map((n) => n.props.accessibilityLabel);
    await toucher(rendu, lignes.find((l) => l?.startsWith('Prêt')));
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/donner/[id]', params: { id: '5', groupe: '10' } });
    await toucher(rendu, lignes.find((l) => l?.startsWith('À relire')));
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/[id]', params: { id: '6', groupe: '10' } });
  });

  test('écrit à ce moment-là : du titre à « Donner », la classe reste cochée', async () => {
    const rendu = await afficher(Quiz, { groupe: '10' });
    await toucher(rendu, TX.nouveau);
    await toucher(rendu, TX.ecrire);
    await act(async () => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function')[0].props.onChangeText('Neuf'));
    await toucher(rendu, TX.creer);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/[id]', params: { id: '9', ajouter: '1', groupe: '10' } });

    const quiz = await afficher(UnQuiz, routeur.push.mock.calls.at(-1)[0].params);
    await toucher(quiz, TX.donner);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/donner/[id]', params: { id: '9', groupe: '10' } });

    const donner = await afficher(Donner, routeur.push.mock.calls.at(-1)[0].params);
    const cochees = parRole(donner, 'checkbox').filter((n) => n.props.accessibilityState.checked).map((n) => n.props.accessibilityLabel);
    expect(cochees).toEqual(['Algèbre, G1']);
  });

  test('avec l’IA : la classe part avec la demande, et le brouillon s’ouvre avec elle', async () => {
    const rendu = await afficher(Quiz, { groupe: '10' });
    await toucher(rendu, TX.nouveau);
    await toucher(rendu, TX.avecIa);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/generer', params: { groupe: '10' } });

    const ia = await afficher(Generer, { groupe: '10' });
    await act(async () => ia.root.findAll((n) => typeof n.props.onChangeText === 'function')[0].props.onChangeText('Les lois de Newton'));
    await toucher(ia, TX.ia.lancer);
    expect(routeur.replace).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/[id]', params: { id: '9', groupe: '10' } });
  });

  test('sans classe, rien ne change : pas de paramètre vide', async () => {
    const rendu = await afficher(Quiz);
    await toucher(rendu, parRole(rendu, 'button').map((n) => n.props.accessibilityLabel).find((l) => l?.startsWith('Prêt')));
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/quiz-enseignant/[id]', params: { id: '5' } });
  });
});

describe('un sondage pour cette classe', () => {
  const saisie = (rendu) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function').length > 0;
  const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];

  test('la liste d’abord ; « Nouveau » laisse sa place à la saisie, « Annuler » le rend', async () => {
    const rendu = await afficher(Sondages, { classe: '2-10' });
    expect(saisie(rendu)).toBe(false);
    await toucher(rendu, TS.nouveau);
    expect(saisie(rendu)).toBe(true);
    expect(bouton(rendu, TS.nouveau)).toBeFalsy();
    await toucher(rendu, TS.annuler);
    expect(saisie(rendu)).toBe(false);
  });

  test.each([['l’école a fermé les sondages', { actif: false, gere: true }, 'fermes'], ['la classe est à un autre', { actif: true, gere: false }, 'nonGeree']])('pas de saisie : %s', async (_, droits, phrase) => {
    sondages = { ...droits, sondages: [] };
    const rendu = await afficher(Sondages, { classe: '2-10' });
    expect(bouton(rendu, TS.nouveau)).toBeFalsy();
    expect(texteEcrit(rendu)).toContain(TS[phrase]);
  });

  test('envoyé, la saisie se ferme', async () => {
    const rendu = await afficher(Sondages, { classe: '2-10' });
    await toucher(rendu, TS.nouveau);
    await act(async () => champ(rendu, TS.question).props.onChangeText('Quel créneau ?'));
    await act(async () => champ(rendu, 'Choix 1').props.onChangeText('Lundi'));
    await act(async () => champ(rendu, 'Choix 2').props.onChangeText('Mardi'));
    await toucher(rendu, TS.envoyer);
    expect(planner.mock.calls.filter(([, o]) => o?.method === 'POST').map(([c]) => c)).toEqual(['/classes/2/10/sondages']);
    expect(saisie(rendu)).toBe(false);
  });
});

test('l’ancienne adresse des formulaires mène à Mes classes', async () => {
  const rendu = await afficher(Formulaires);
  expect(rendu.root.findAll((n) => n.props.href)[0].props.href).toBe('/classes');
});
