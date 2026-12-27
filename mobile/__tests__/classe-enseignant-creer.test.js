// Rôle : « Créer » dans une classe (MOB-25, lot A, avenant du 26 déc.) : ce que la feuille propose, ce que l'école a fermé, l'ordre et la fermeture au lecteur d'écran, et la classe qui suit jusqu'à « Donner aux étudiants ».
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const { planner } = require('../src/api/client');
const { fr } = require('../src/enseignant/quiz/textes');
const UneClasse = require('../src/app/classes/[classe]/index').default;
const Quiz = require('../src/app/quiz-enseignant/index').default;
const UnQuiz = require('../src/app/quiz-enseignant/[id]').default;
const Generer = require('../src/app/quiz-enseignant/generer').default;
const Donner = require('../src/app/quiz-enseignant/donner/[id]').default;
const Formulaires = require('../src/app/formulaires/index').default;
const Sondages = require('../src/app/formulaires/[classe]').default;

const { fr: frSondages } = require('../src/enseignant/formulaires/textes');

const TX = fr.quizProf;
const TS = frSondages.formulairesProf;
const SUPPORT = 'Un support, Un document ou un lien';
const ANNONCE = 'Une annonce, Un message à la classe';
const QUIZ = 'Un quiz, Nouveau, ou déjà prêt';
const SONDAGE = 'Un sondage, Une question, sans bonne réponse';
const DEVOIR = 'Un devoir, Un travail à rendre, avec une date';
const refus = (statut) => Object.assign(new Error('refus'), { statut });

let cibles;
let sondages;
beforeEach(() => {
  cibles = { publics: ['etudiants'], groupes: [{ id: 10, nom: 'G1' }] };
  sondages = { actif: true, gere: true, sondages: [] };
  routeur.push.mockClear();
  routeur.replace.mockClear();
  planner.mockReset();
  planner.mockImplementation((chemin, options = {}) => {
    if (options.method === 'POST' && chemin === '/studio-quiz/questionnaires') return Promise.resolve({ id_questionnaire: 9 });
    if (chemin === '/studio-quiz/ia') return Promise.resolve({ texte: true, restantes: { quiz: 3 }, nombre_max: 20 });
    if (chemin.startsWith('/studio-quiz/ia/generations')) return Promise.resolve({ id_questionnaire: 9 });
    if (/^\/classes\/.*\/supports$/.test(chemin)) return Promise.resolve({ classe: { nom_cours: 'Algèbre', nom_groupe: 'G1' }, sections: [] });
    if (chemin === '/annonces/cibles') return cibles instanceof Error ? Promise.reject(cibles) : Promise.resolve(cibles);
    if (options.method === 'POST' && chemin.endsWith('/sondages')) return Promise.resolve({ id_sondage: 1 });
    if (chemin.endsWith('/sondages')) return Promise.resolve(sondages);
    if (chemin === '/studio-quiz/questionnaires') return Promise.resolve([{ id_questionnaire: 5, titre: 'Prêt', nb_questions: 3, a_relire: 0 }, { id_questionnaire: 6, titre: 'À relire', nb_questions: 3, a_relire: 2 }]);
    if (chemin.startsWith('/studio-quiz/questionnaires/')) return Promise.resolve({ id_questionnaire: 9, titre: 'Neuf', questions: [{ id_question: 1, type: 'choix_unique', enonce: 'Q', a_relire: false, contenu: {} }] });
    if (chemin.startsWith('/studio-quiz/sessions')) return Promise.resolve([{ id_session: 1, id_questionnaire: 5, titre: 'Prêt', statut: 'fermee', mode: 'rythme', id_groupe: 20, copies_rendues: 2, cree_le: '2026-12-01T09:00:00Z' }]);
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
const fenetre = (rendu) => rendu.root.findAll((n) => n.props.onRequestClose && 'visible' in n.props)[0];
const boutonsDe = (zone) => zone.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button').map((n) => n.props.accessibilityLabel);
const ouvrirLaFeuille = async () => {
  const rendu = await afficher(UneClasse, { classe: '2-10' });
  await toucher(rendu, 'Créer pour G1');
  return rendu;
};

describe('la feuille', () => {
  test('fermée au départ ; ouverte, elle se lit dans l’ordre : son titre, Fermer, puis les actions', async () => {
    const rendu = await afficher(UneClasse, { classe: '2-10' });
    expect(fenetre(rendu).props.visible).toBe(false);
    await toucher(rendu, 'Créer pour G1');
    expect(fenetre(rendu).props.visible).toBe(true);
    const lus = fenetre(rendu).findAll((n) => typeof n.type === 'string' && ['header', 'button'].includes(n.props.accessibilityRole)).map((n) => n.props.accessibilityLabel ?? n.props.children);
    expect(lus).toEqual(['Créer pour G1', 'Fermer', SUPPORT, ANNONCE, QUIZ, SONDAGE, DEVOIR]);
  });

  test('« Fermer » et le geste de retour la ferment, sans changer d’écran', async () => {
    const rendu = await ouvrirLaFeuille();
    await toucher(rendu, 'Fermer');
    expect(fenetre(rendu).props.visible).toBe(false);
    await toucher(rendu, 'Créer pour G1');
    await act(async () => fenetre(rendu).props.onRequestClose());
    expect(fenetre(rendu).props.visible).toBe(false);
    expect(routeur.push).not.toHaveBeenCalled();
  });

  test('chaque action ouvre son écran avec la classe, puis la feuille se ferme', async () => {
    const rendu = await ouvrirLaFeuille();
    for (const libelle of [SUPPORT, ANNONCE, QUIZ, SONDAGE, DEVOIR]) {
      let ouverteAuDepart;
      routeur.push.mockImplementationOnce(() => { ouverteAuDepart = fenetre(rendu).props.visible; });
      await toucher(rendu, libelle);
      // L'écran part pendant que la feuille est encore là : fermée d'abord, elle avalait la navigation
      expect(ouverteAuDepart).toBe(true);
      expect(fenetre(rendu).props.visible).toBe(false);
      await toucher(rendu, 'Créer pour G1');
    }
    expect(routeur.push.mock.calls.map(([chemin]) => chemin)).toEqual([
      '/classes/2-10/supports?ecrire=1',
      '/classes/2-10/annonces?ecrire=1',
      '/quiz-enseignant?groupe=10',
      { pathname: '/formulaires/[classe]', params: { classe: '2-10', nom: 'Algèbre, G1', ecrire: '1' } },
      '/classes/2-10/devoirs?ecrire=1',
    ]);
  });

  test('ce que l’école a fermé n’a pas de ligne', async () => {
    cibles = { publics: [], groupes: [] };
    sondages = { actif: false, gere: true, sondages: [] };
    expect(boutonsDe(fenetre(await ouvrirLaFeuille()))).toEqual(['Fermer', SUPPORT, QUIZ, DEVOIR]);
  });

  test('des annonces illisibles restent proposées', async () => {
    cibles = refus(500);
    expect(boutonsDe(fenetre(await ouvrirLaFeuille()))).toContain(ANNONCE);
  });
});

describe('un quiz pour cette classe', () => {
  test('l’écran dit la classe et ne garde que ce qui sert à choisir', async () => {
    const texte = texteEcrit(await afficher(Quiz, { groupe: '10' }));
    expect(texte).toContain('Pour G1');
    expect(texte).toContain(TX.prendre);
    expect(texte).not.toContain(TX.dejaDonnes);
    const sansClasse = texteEcrit(await afficher(Quiz));
    expect(sansClasse).toContain(TX.dejaDonnes);
    expect(sansClasse).not.toContain('Pour G1');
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
  // Relancer le rappel de useFocusEffect simule un retour sur l'écran
  const avecRetour = async (params) => {
    const navigation = require('expo-router');
    const dorigine = navigation.useFocusEffect;
    let revenir;
    navigation.useFocusEffect = (effet) => { revenir = effet; dorigine(effet); };
    const rendu = await afficher(Sondages, params);
    return { rendu, revenir: async () => { await act(async () => { revenir(); }); navigation.useFocusEffect = dorigine; } };
  };

  test('depuis « Créer », la saisie est ouverte ; depuis la ligne Sondages, c’est la liste', async () => {
    expect(saisie(await afficher(Sondages, { classe: '2-10', ecrire: '1' }))).toBe(true);
    const liste = await afficher(Sondages, { classe: '2-10' });
    expect(saisie(liste)).toBe(false);
    expect(bouton(liste, TS.nouveau)).toBeTruthy();
  });

  test.each([['l’école a fermé les sondages', { actif: false, gere: true }, 'fermes'], ['la classe est à un autre', { actif: true, gere: false }, 'nonGeree']])('la saisie demandée reste fermée : %s', async (_, droits, phrase) => {
    sondages = { ...droits, sondages: [] };
    const rendu = await afficher(Sondages, { classe: '2-10', ecrire: '1' });
    expect(saisie(rendu)).toBe(false);
    expect(texteEcrit(rendu)).toContain(TS[phrase]);
  });

  test('« Annuler » la ferme, et revenir sur l’écran ne la rouvre pas', async () => {
    const { rendu, revenir } = await avecRetour({ classe: '2-10', ecrire: '1' });
    await toucher(rendu, TS.annuler);
    expect(saisie(rendu)).toBe(false);
    await revenir();
    expect(saisie(rendu)).toBe(false);
  });

  test('envoyé, elle se ferme, et revenir sur l’écran ne la rouvre pas', async () => {
    const { rendu, revenir } = await avecRetour({ classe: '2-10', ecrire: '1' });
    await act(async () => champ(rendu, TS.question).props.onChangeText('Quel créneau ?'));
    await act(async () => champ(rendu, 'Choix 1').props.onChangeText('Lundi'));
    await act(async () => champ(rendu, 'Choix 2').props.onChangeText('Mardi'));
    await toucher(rendu, TS.envoyer);
    expect(planner.mock.calls.filter(([, o]) => o?.method === 'POST').map(([c]) => c)).toEqual(['/classes/2/10/sondages']);
    expect(saisie(rendu)).toBe(false);
    await revenir();
    expect(saisie(rendu)).toBe(false);
  });
});

test('l’ancienne adresse des formulaires mène à Mes classes', async () => {
  const rendu = await afficher(Formulaires);
  expect(rendu.root.findAll((n) => n.props.href)[0].props.href).toBe('/classes');
});
