// Rôle : page d'une classe de l'enseignant (MOB-25, lot A) : une ligne par partie, son nombre et ce qui attend, les anciennes adresses ; rien ne défile de côté ni ne recouvre une ligne (défaut vu par le chef le 26 déc.).
// Repris de MOB-16, lot 1a : « accès perdu » sur 403 et 404 sans Réessayer, et une réponse en retard qui n'écrase pas l'écran.
import React from 'react';
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('../src/classes/choix', () => ({ choisirPieceAnnonce: jest.fn(async () => null), choisirFichiersSupports: jest.fn(async () => []) }));
jest.doMock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const { planner } = require('../src/api/client');
const { classerLectureClasse, dernierAppel } = require('../src/classes/lecture');
const { chercherEleves, trierEleves } = require('../src/classes/eleves');
const { fr } = require('../src/classes/textes');
const UneClasse = require('../src/app/classes/[classe]/index').default;
const Etudiants = require('../src/app/classes/[classe]/eleves').default;
const Supports = require('../src/app/classes/[classe]/supports').default;
const Annonces = require('../src/app/classes/[classe]/annonces').default;
const MesClasses = require('../src/app/classes/index').default;

const TX = fr.classes;
const refus = (statut) => Object.assign(new Error('refus'), { statut });
const espaceDe = (nom, supports = []) => ({ classe: { nom_cours: 'Algèbre', nom_groupe: nom }, sections: [{ id_section: 1, titre: 'Cours', visible: true, supports }] });
const fils = (n, etat) => Array.from({ length: n }, (_, i) => ({ id_question: `${etat}${i}`, titre: 'Question', etat }));
const ELEVES = [
  { id_user: 1, nom: 'Zerrad', prenom: 'Aya', email: 'aya@exemple.test', telephone: '0600000000' },
  { id_user: 2, nom: 'Élan', prenom: 'Noé' },
  { id_user: 3, nom: 'Dupré', prenom: 'Zoé' },
  { id_user: 4, nom: 'Dupré', prenom: 'Anaïs' },
];

let reponses;
const lire = (valeur) => (typeof valeur === 'function' ? valeur() : Promise.resolve(valeur));
beforeEach(() => {
  reponses = {
    espace: espaceDe('G1', [{ id_support: 1, titre: 'Chapitre 1', visible: true, createdAt: '2026-12-20T09:00:00Z' }, { id_support: 2, titre: 'Chapitre 2', visible: false, createdAt: '2026-12-22T09:00:00Z' }]),
    eleves: { etudiants: ELEVES },
    annonces: { data: [{ id: 1, titre: 'A', cible: 'Groupe G1', date: '2026-12-24T09:00:00Z' }, { id: 2, titre: 'B', cible: 'Groupe G10', date: '2026-12-25T09:00:00Z' }] },
    devoirs: { data: [{ id: 1, titre: 'TP 1', type: 'fichier', id_cours: 2, id_groupe: 10, date_limite: '2027-01-04T22:59:00Z' }, { id: 2, titre: 'Autre classe', type: 'fichier', id_cours: 2, id_groupe: 20, date_limite: '2027-01-04T22:59:00Z' }] },
    droits: { peut_repondre: true },
    fils: { fils: [...fils(2, 'a_repondre'), ...fils(4, 'avec_reponse')], curseur: null },
    sansReponse: { fils: [], curseur: null },
    quiz: [{ id_session: 1, id_questionnaire: 5, statut: 'fermee', id_groupe: 10 }, { id_session: 2, id_questionnaire: 6, statut: 'ouverte', id_groupe: 10 }, { id_session: 3, id_questionnaire: 6, statut: 'ouverte', id_groupe: 20 }],
    sondages: { actif: true, gere: true, sondages: [{ id_sondage: 1, clos_le: null, ferme_le: null, choix: [] }, { id_sondage: 2, clos_le: '2026-12-20T09:00:00Z', choix: [] }, { id_sondage: 3, clos_le: null, ferme_le: '2020-01-01', choix: [] }] },
  };
  routeur.push.mockClear();
  planner.mockReset();
  planner.mockImplementation((chemin) => {
    if (/^\/classes\/.*\/supports$/.test(chemin)) return lire(reponses.espace);
    if (chemin.endsWith('/eleves')) return lire(reponses.eleves);
    if (chemin.endsWith('/sondages')) return lire(reponses.sondages);
    if (chemin === '/devoirs/fichiers') return lire(reponses.devoirs);
    if (chemin === '/annonces/envoyees') return lire(reponses.annonces);
    if (/\/fils\?filtre=sans_reponse/.test(chemin)) return lire(reponses.sansReponse);
    if (chemin.endsWith('/fils')) return lire(reponses.fils);
    if (chemin.startsWith('/questions-classe/')) return lire(reponses.droits);
    if (chemin.startsWith('/studio-quiz/sessions')) return Promise.resolve(reponses.quiz);
    if (chemin === '/annonces/cibles') return Promise.resolve({ publics: ['etudiants'], groupes: [{ id: 10, nom: 'G1' }] });
    return Promise.resolve([]);
  });
});

const ouvrir = (Composant, params = {}) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, { classe: '2-10', ...params });
  return monter(Composant);
};
const lignes = (rendu) => parRole(rendu, 'button').map((n) => n.props.accessibilityLabel).filter((l) => l !== 'Retour');
const renvoi = (rendu) => rendu.root.findAll((n) => n.props.href)[0]?.props.href;
const toucher = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });
const enAttente = () => {
  let resoudre;
  const promesse = new Promise((r) => { resoudre = r; });
  return { promesse, resoudre };
};

describe('la page', () => {
  test('chaque ligne avec son nombre, la dernière date et ce qui attend', async () => {
    const rendu = await ouvrir(UneClasse);
    expect(lignes(rendu)).toEqual([
      'Étudiants, 4',
      'Supports, 2, Dernier ajout le 22 déc.',
      'Annonces, 1, Dernière le 24 déc.',
      'Devoirs, 1',
      'Quiz, 2, 1 en cours',
      'Questions, 6, 2 sans réponse',
      'Sondages, 3, 1 en cours',
    ]);
    expect(texteEcrit(rendu)).toContain('Algèbre');
    // Le nombre d'étudiants n'est écrit que sur sa ligne
    expect(texteEcrit(rendu)).toContain('G1');
    expect(texteEcrit(rendu)).not.toContain('4 étudiants');
  });

  test('chaque ligne ouvre son écran ; les sondages gardent le nom de la classe', async () => {
    const rendu = await ouvrir(UneClasse);
    for (const libelle of lignes(rendu)) await toucher(rendu, libelle);
    expect(routeur.push.mock.calls.map(([chemin]) => chemin)).toEqual([
      '/classes/2-10/eleves', '/classes/2-10/supports', '/classes/2-10/annonces', '/classes/2-10/devoirs', '/quiz-enseignant?groupe=10', '/classes/2-10/questions',
      { pathname: '/formulaires/[classe]', params: { classe: '2-10', nom: 'Algèbre, G1' } },
    ]);
  });

  test.each([['fermés par l’école', { actif: false, gere: true, sondages: [] }], ['classe d’un autre', { actif: true, gere: false, sondages: [] }], ['illisibles', () => Promise.reject(refus(500))]])(
    'pas de ligne Sondages : %s', async (_, sondages) => {
      reponses.sondages = sondages;
      expect(lignes(await ouvrir(UneClasse)).some((l) => l.startsWith('Sondages'))).toBe(false);
    },
  );

  test('plus d’une page de questions : le nombre est un minimum, et les sans réponse sont comptées à part', async () => {
    reponses.fils = { fils: fils(20, 'avec_reponse'), curseur: 'suite' };
    reponses.sansReponse = { fils: fils(3, 'a_repondre'), curseur: null };
    expect(lignes(await ouvrir(UneClasse))).toContain('Questions, 20+, 3 sans réponse');
    reponses.sansReponse = { fils: fils(20, 'a_repondre'), curseur: 'suite' };
    expect(lignes(await ouvrir(UneClasse))).toContain('Questions, 20+, Plus de 20 sans réponse');
  });

  test.each([['peut_repondre faux', { peut_repondre: false }], ['403', () => Promise.reject(refus(403))], ['404', () => Promise.reject(refus(404))], ['une panne', () => Promise.reject(refus(500))]])(
    'pas de ligne Questions, sans message : %s', async (_, droits) => {
      reponses.droits = droits;
      const rendu = await ouvrir(UneClasse);
      expect(lignes(rendu).some((l) => l.startsWith('Questions'))).toBe(false);
      expect(lignes(rendu)).toContain('Étudiants, 4');
    },
  );

  test('un nombre illisible laisse sa ligne, sans nombre, et ne ferme pas la page', async () => {
    reponses.eleves = () => Promise.reject(refus(500));
    reponses.annonces = () => Promise.reject(refus(500));
    reponses.fils = () => Promise.reject(refus(500));
    // Le serveur a gardé les devoirs fermés (503) : la ligne reste, son écran le dit
    reponses.devoirs = () => Promise.reject(refus(503));
    expect(lignes(await ouvrir(UneClasse)).slice(0, 6)).toEqual(['Étudiants', 'Supports, 2, Dernier ajout le 22 déc.', 'Annonces', 'Devoirs', 'Quiz, 2, 1 en cours', 'Questions']);
  });

  test('ouverte sans page derrière elle, le retour mène à Mes classes', async () => {
    routeur.canGoBack = () => false;
    const rendu = await ouvrir(UneClasse);
    await toucher(rendu, 'Retour');
    routeur.canGoBack = () => true;
    expect(routeur.replace).toHaveBeenLastCalledWith('/classes');
  });
});

// Le défaut du 26 décembre : la barre de parties défilait de côté, se comprimait, et la liste passait dessus.
describe('rien ne se recouvre', () => {
  const RECOUVRE = /(^|\s)(absolute|-m[trblxyse]?-\S+|h-\d+|h-\[\S+|max-h-\S+|overflow-hidden)(?=\s|$)/;
  const natifs = (rendu) => rendu.root.findAll((n) => typeof n.type === 'string');
  test.each([['la page', () => UneClasse], ['les étudiants', () => Etudiants], ['les supports', () => Supports], ['les annonces', () => Annonces]])('%s', async (_, ecran) => {
    const rendu = await ouvrir(ecran());
    expect(rendu.root.findAll((n) => n.props.horizontal === true)).toHaveLength(0);
    expect(parRole(rendu, 'tablist')).toHaveLength(0);
    // Une ligne, un champ ou un bouton grandit avec son texte : hauteur minimale, jamais fixe, et aucune place hors du flux
    const zones = natifs(rendu).filter((n) => /min-h-/.test(n.props.className ?? ''));
    expect(zones.length).toBeGreaterThan(0);
    for (const zone of zones) expect(zone.props.className).not.toMatch(RECOUVRE);
    expect(natifs(rendu).some((n) => [n.props.style].flat(3).some((s) => s?.position === 'absolute'))).toBe(false);
  });

});

describe('anciennes adresses', () => {
  test.each([
    ['fil', undefined, '/classes/2-10/supports'],
    ['supports', undefined, '/classes/2-10/supports'],
    ['eleves', undefined, '/classes/2-10/eleves'],
    ['questions', undefined, '/classes/2-10/questions'],
    ['devoirs', undefined, '/classes/2-10/devoirs'],
    ['annonces', '1', '/classes/2-10/annonces?ecrire=1'],
    ['supports', '1', '/classes/2-10/supports'],
  ])('partie=%s, ecrire=%s', async (partie, ecrire, attendu) => {
    expect(renvoi(await ouvrir(UneClasse, { partie, ecrire }))).toBe(attendu);
  });

  test.each(['inconnue', 'constructor'])('partie=%s, inconnue : la page de la classe', async (partie) => {
    const rendu = await ouvrir(UneClasse, { partie });
    expect(renvoi(rendu)).toBeUndefined();
    expect(lignes(rendu)).toContain('Étudiants, 4');
  });
});

describe('les étudiants', () => {
  test('triés par nom de famille puis prénom, sans courriel ni téléphone', async () => {
    const rendu = await ouvrir(Etudiants);
    const noms = rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessible && n.props.accessibilityLabel).map((n) => n.props.accessibilityLabel).filter((l) => /Zerrad|Élan|Dupré/.test(l));
    expect(noms).toEqual(['Dupré Anaïs', 'Dupré Zoé', 'Élan Noé', 'Zerrad Aya']);
    expect(JSON.stringify(rendu.toJSON())).not.toMatch(/exemple\.test|0600000000/);
  });

  test('la recherche ignore accents, capitales et ordre ; sans résultat, elle le dit et s’efface', async () => {
    expect(chercherEleves(trierEleves(ELEVES), 'elan').map((e) => e.id_user)).toEqual([2]);
    expect(chercherEleves(ELEVES, ' zoe  DUPRE ').map((e) => e.id_user)).toEqual([3]);
    expect(chercherEleves(ELEVES, '  ')).toHaveLength(4);
    const rendu = await ouvrir(Etudiants);
    const champ = () => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.chercherNom)[0];
    await act(async () => champ().props.onChangeText('personne'));
    expect(texteEcrit(rendu)).toContain(TX.aucunNom);
    expect(texteEcrit(rendu)).not.toContain('Zerrad');
    await toucher(rendu, TX.effacerRecherche);
    expect(texteEcrit(rendu)).toContain('Zerrad');
  });

  test('classe sans étudiant', async () => {
    reponses.eleves = { etudiants: [] };
    expect(texteEcrit(await ouvrir(Etudiants))).toContain('Aucun étudiant dans ce groupe.');
  });
});

describe('la saisie d’une section', () => {
  test('une relecture manquée garde la saisie et propose Réessayer', async () => {
    const rendu = await ouvrir(Supports);
    await toucher(rendu, TX.parSection);
    await toucher(rendu, TX.nouvelleSection);
    const champ = () => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.titreSection)[0];
    await act(async () => champ().props.onChangeText('Cours en ligne'));
    reponses.espace = () => Promise.reject(Object.assign(new Error('réseau'), { code: 'RESEAU' }));
    const relire = rendu.root.findAll((n) => typeof n.props.onReessayer === 'function')[0].props.onReessayer;
    await act(async () => { await relire(); });
    expect(texteEcrit(rendu)).toContain(TX.classeHorsLigne);
    expect(bouton(rendu, 'Réessayer')).toBeTruthy();
    expect(champ().props.value).toBe('Cours en ligne');
  });
});

describe('lecture de la classe', () => {
  test('403 et 404 disent « accès perdu » ; le reste suit classerLecture', () => {
    expect(classerLectureClasse(refus(403))).toBe('accesPerdu');
    expect(classerLectureClasse(refus(404))).toBe('accesPerdu');
    expect(classerLectureClasse({ code: 'RESEAU' })).toBe('horsLigne');
    expect(classerLectureClasse(refus(500))).toBe('echec');
    expect(classerLectureClasse(null)).toBeNull();
  });

  test('dernierAppel : seul le dernier numéro est le dernier', () => {
    const appels = dernierAppel();
    const premier = appels.lancer();
    const second = appels.lancer();
    expect(appels.estDernier(premier)).toBe(false);
    expect(appels.estDernier(second)).toBe(true);
  });

  test.each([403, 404])('un %i dit « accès perdu », sans Réessayer ni ligne', async (statut) => {
    reponses.espace = () => Promise.reject(refus(statut));
    const rendu = await ouvrir(UneClasse);
    expect(texteEcrit(rendu)).toContain(TX.accesPerdu);
    expect(lignes(rendu)).toEqual([]);
  });

  test('une adresse illisible le dit, sans rien demander au serveur', async () => {
    const rendu = await ouvrir(UneClasse, { classe: 'abc' });
    expect(texteEcrit(rendu)).toContain(TX.introuvable);
    expect(planner).not.toHaveBeenCalled();
  });

  test('une réponse en retard (classe quittée) n’écrase pas la classe affichée', async () => {
    const lente = enAttente();
    planner.mockImplementation((chemin) => {
      if (chemin === '/classes/2/10/supports') return lente.promesse;
      if (chemin === '/classes/2/20/supports') return Promise.resolve(espaceDe('G2'));
      return Promise.reject(refus(500));
    });
    const rendu = await ouvrir(UneClasse);
    parametres.classe = '2-20';
    await act(async () => { rendu.update(<UneClasse />); });
    expect(texteEcrit(rendu)).toContain('G2');
    await act(async () => { lente.resoudre(espaceDe('G1')); });
    expect(texteEcrit(rendu)).toContain('G2');
    expect(texteEcrit(rendu)).not.toContain('G1');
  });
});

test('Mes classes : la liste s’affiche avant les supports, la date se lit, un compte en échec ne cache rien', async () => {
  const lent = enAttente();
  const classe = (id, nom, seance) => ({ id_cours: 2, id_groupe: id, nom_cours: 'Algèbre', nom_groupe: nom, prochaine_seance: seance });
  planner.mockImplementation((chemin) => {
    if (chemin === '/enseignants/mes-classes') return Promise.resolve([classe(10, 'G1', { date: '2027-01-04', heure_debut: '08:30:00' }), classe(20, 'G2', null)]);
    return chemin.includes('20') ? Promise.reject(refus(500)) : lent.promesse;
  });
  const rendu = await monter(MesClasses);
  const ecrit = () => lignes(rendu).map((l) => l.replace(/\u00a0/g, ' '));
  expect(ecrit()).toEqual(['Algèbre. G1. Prochaine séance : lundi 4 janv., 8 h 30', 'Algèbre. G2. Aucune séance à venir']);
  await act(async () => { lent.resoudre(reponses.espace); });
  expect(ecrit()[0]).toBe('Algèbre. G1. Prochaine séance : lundi 4 janv., 8 h 30. 2 supports');
  expect(ecrit()[1]).toBe('Algèbre. G2. Aucune séance à venir');
});

test('Mes classes : tirer relit ; un échec garde la liste et propose de réessayer', async () => {
  const { RefreshControl } = require('react-native');
  let panne = false;
  planner.mockImplementation((chemin) => {
    if (chemin !== '/enseignants/mes-classes') return Promise.resolve(espaceDe('G1'));
    return panne ? Promise.reject(refus(500)) : Promise.resolve([{ id_cours: 2, id_groupe: 10, nom_cours: 'Algèbre', nom_groupe: 'G1' }]);
  });
  const rendu = await monter(MesClasses);
  panne = true;
  const roue = rendu.root.findAll((n) => n.props.refreshControl)[0].props.refreshControl;
  expect(roue.type).toBe(RefreshControl);
  await act(async () => { await roue.props.onRefresh(); });
  expect(texteEcrit(rendu)).toContain(TX.echec);
  expect(texteEcrit(rendu)).toContain('Algèbre');
  panne = false;
  await toucher(rendu, 'Réessayer');
  expect(texteEcrit(rendu)).not.toContain(TX.echec);
});

test('Mes classes : une liste en retard n’écrase pas le rechargement plus récent', async () => {
  const lente = enAttente();
  const listes = [lente.promesse, Promise.resolve([{ id_cours: 2, id_groupe: 20, nom_cours: 'Algèbre', nom_groupe: 'Récent' }])];
  planner.mockImplementation((chemin) => (chemin === '/enseignants/mes-classes' ? listes.shift() : Promise.resolve(espaceDe('Récent'))));
  // Le dernier rappel de useFocusEffect : le relancer simule un retour sur l'écran
  const navigation = require('expo-router');
  const dorigine = navigation.useFocusEffect;
  let revenir;
  navigation.useFocusEffect = (effet) => { revenir = effet; dorigine(effet); };
  const rendu = await monter(MesClasses);
  // Un second chargement part avant la fin du premier
  await act(async () => { revenir(); });
  navigation.useFocusEffect = dorigine;
  expect(texteEcrit(rendu)).toContain('Récent');
  await act(async () => { lente.resoudre([{ id_cours: 2, id_groupe: 10, nom_cours: 'Algèbre', nom_groupe: 'Ancien' }]); });
  expect(texteEcrit(rendu)).toContain('Récent');
  expect(texteEcrit(rendu)).not.toContain('Ancien');
});
