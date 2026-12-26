// Rôle : questions de la classe côté enseignant (MOB-16, lot 4) : partie montrée selon peut_repondre, liste du bon groupe et ses filtres,
// Répondre (vide, hors connexion, même référence, réponse perdue, 409), reçu ; la réponse se retrouve côté étudiant ; barre à cinq parties.
import { AccessibilityInfo } from 'react-native';
import { doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() };
});
jest.doMock('../src/classes/choix', () => ({ choisirPieceAnnonce: jest.fn(async () => null), choisirFichierSupport: jest.fn() }));
jest.doMock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const Network = require('expo-network');
const UneClasse = require('../src/app/classes/[classe]').default;
const QuestionDeLaClasse = require('../src/app/classes/question').default;
const FilEtudiant = require('../src/app/questions/[classe]/[fil]').default;
const { fr } = require('../src/enseignant/questions/textes');

const TX = fr.questionsClasse;
const BASE = '/questions-classe/classes/3/10';
const QUESTION = { id_question: 7, titre: 'Date du partiel', texte: 'Le partiel est-il avancé ?', cree_le: '2026-12-20T09:00:00Z', etat: 'a_repondre', auteur: { role: 'etudiant', est_moi: false, nom: null }, reponse: null };
const avecReponse = (texte, estMoi = true, nom = 'Prof Fictif') => ({ ...QUESTION, etat: 'avec_reponse', reponse: { id_reponse: 1, texte, cree_le: '2026-12-25T10:00:00Z', auteur: { role: 'enseignant', est_moi: estMoi, nom } } });
const ErreurApi = (statut, code) => new client.ErreurApi(statut, 'refus', code);

let droits;
let liste;
let fil;
let reponse;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === BASE) return typeof droits === 'function' ? droits() : Promise.resolve(droits);
    if (chemin.startsWith(`${BASE}/fils/7/reponse`) && options.method === 'POST') return reponse(options.body);
    if (chemin === `${BASE}/fils/7`) return Promise.resolve(typeof fil === 'function' ? fil() : fil);
    if (chemin.startsWith(`${BASE}/fils`)) return typeof liste === 'function' ? liste(chemin) : Promise.resolve(liste);
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Cours fictif', nom_groupe: 'TD1' }, sections: [] });
    if (chemin.endsWith('/eleves')) return Promise.resolve({ etudiants: [] });
    return Promise.resolve([]);
  });
};

const bouton = (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  return trouves[trouves.length - 1];
};
const toucher = async (rendu, libelle) => {
  const cible = bouton(rendu, libelle);
  expect(cible).toBeTruthy();
  await act(async () => { await cible.props.onPress(); });
  await act(async () => {});
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const postes = () => client.planner.mock.calls.filter(([c, o]) => c === `${BASE}/fils/7/reponse` && o?.method === 'POST');
const ouvrir = async (Composant, params) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, params);
  return monter(Composant);
};
const onglets = (rendu) => parRole(rendu, 'tab').map((n) => n.props.accessibilityLabel);

beforeEach(() => {
  client.planner.mockReset();
  droits = { peut_publier: true, peut_repondre: true };
  liste = { fils: [QUESTION], curseur: null };
  fil = QUESTION;
  reponse = () => Promise.resolve({ id_reponse: 1 });
  serveur();
  Network.getNetworkStateAsync.mockResolvedValue({ isConnected: true });
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('partie Questions de la fiche de classe', () => {
  test('montrée quand le serveur laisse répondre ; la barre défile à l’horizontale avec ses cinq parties', async () => {
    const rendu = await ouvrir(UneClasse, { classe: '3-10' });
    expect(onglets(rendu)).toEqual(['Supports', 'Annonces', 'Élèves', 'Fil', 'Questions']);
    const barre = rendu.root.findAll((n) => n.props.accessibilityRole === 'tablist' && n.props.horizontal === true);
    expect(barre.length).toBeGreaterThan(0);
  });

  test.each([
    ['peut_repondre faux', () => Promise.resolve({ peut_publier: true, peut_repondre: false })],
    ['403', () => Promise.reject(ErreurApi(403))],
    ['404', () => Promise.reject(ErreurApi(404))],
  ])('cachée sans message : %s', async (_, reponseDroits) => {
    droits = reponseDroits;
    const rendu = await ouvrir(UneClasse, { classe: '3-10', partie: 'questions' });
    expect(onglets(rendu)).not.toContain('Questions');
    expect(client.planner.mock.calls.some(([c]) => c.startsWith(`${BASE}/fils`))).toBe(false);
  });

  test('la liste lit les fils du cours et du groupe de la classe, et un fil s’ouvre pour répondre', async () => {
    const rendu = await ouvrir(UneClasse, { classe: '3-10', partie: 'questions' });
    expect(client.planner).toHaveBeenCalledWith(`${BASE}/fils`);
    expect(texteEcrit(rendu)).toContain('Date du partiel');
    await toucher(rendu, 'Date du partiel. À répondre, Un étudiant');
    expect(routeur.push).toHaveBeenCalledWith({ pathname: '/classes/question', params: { classe: '3-10', fil: '7' } });
  });

  test('filtre Sans réponse envoyé au serveur ; vide et vide filtré ont chacun leur phrase', async () => {
    liste = { fils: [], curseur: null };
    const rendu = await ouvrir(UneClasse, { classe: '3-10', partie: 'questions' });
    expect(texteEcrit(rendu)).toContain(TX.vide);
    await toucher(rendu, 'Sans réponse');
    expect(client.planner).toHaveBeenCalledWith(`${BASE}/fils?filtre=sans_reponse`);
    expect(texteEcrit(rendu)).toContain(TX.videFiltre);
  });

  test('échec de la liste : la phrase du § 12 et Réessayer', async () => {
    liste = () => Promise.reject(ErreurApi(500));
    const rendu = await ouvrir(UneClasse, { classe: '3-10', partie: 'questions' });
    expect(texteEcrit(rendu)).toContain(TX.echec);
    liste = { fils: [QUESTION], curseur: null };
    await toucher(rendu, 'Réessayer');
    expect(texteEcrit(rendu)).toContain('Date du partiel');
  });
});

describe('répondre à une question', () => {
  const ecrireReponse = async (rendu, texte) => {
    await act(async () => champ(rendu, TX.reponse).props.onChangeText(texte));
  };
  const ouvrirRedaction = async () => {
    const rendu = await ouvrir(QuestionDeLaClasse, { classe: '3-10', fil: '7' });
    await toucher(rendu, TX.repondre);
    return rendu;
  };

  test('le fil s’ouvre avec Répondre et la phrase de visibilité ; une réponse vide ne part pas', async () => {
    const rendu = await ouvrirRedaction();
    expect(texteEcrit(rendu)).toContain('Le partiel est-il avancé ?');
    expect(texteEcrit(rendu)).toContain(TX.visibilite);
    await toucher(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.vide_reponse);
    expect(postes()).toHaveLength(0);
  });

  test('la réponse part avec sa référence ; reçu, puis le fil relu la montre', async () => {
    const rendu = await ouvrirRedaction();
    await ecrireReponse(rendu, 'Non, il reste le 12.');
    fil = avecReponse('Non, il reste le 12.');
    await toucher(rendu, TX.publier);
    const [[, options]] = postes();
    expect(options.body.texte).toBe('Non, il reste le 12.');
    expect(options.body.reference_demande).toMatch(/^[0-9a-f-]{36}$/i);
    expect(texteEcrit(rendu)).toContain(TX.publiee);
    expect(texteEcrit(rendu)).toContain('Non, il reste le 12.');
    expect(bouton(rendu, TX.repondre)).toBeUndefined();
  });

  test('hors connexion, rien ne part et le texte reste', async () => {
    Network.getNetworkStateAsync.mockResolvedValueOnce({ isConnected: false });
    const rendu = await ouvrirRedaction();
    await ecrireReponse(rendu, 'Texte gardé');
    await toucher(rendu, TX.publier);
    expect(postes()).toHaveLength(0);
    expect(texteEcrit(rendu)).toContain(TX.horsLigne);
    expect(champ(rendu, TX.reponse).props.value).toBe('Texte gardé');
  });

  test('réponse perdue : « n’a pas été confirmée », texte gardé, et le nouvel essai garde la même référence', async () => {
    reponse = () => Promise.reject(ErreurApi(0, 'RESEAU'));
    const rendu = await ouvrirRedaction();
    await ecrireReponse(rendu, 'Oui');
    await toucher(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.nonConfirmee);
    expect(champ(rendu, TX.reponse).props.value).toBe('Oui');
    reponse = () => Promise.resolve({ id_reponse: 1 });
    fil = avecReponse('Oui');
    await toucher(rendu, TX.publier);
    const [premier, second] = postes();
    expect(second[1].body.reference_demande).toBe(premier[1].body.reference_demande);
    expect(texteEcrit(rendu)).toContain(TX.publiee);
  });

  test('réponse perdue mais arrivée : le fil relu la montre, et c’est le reçu, pas l’erreur', async () => {
    reponse = () => Promise.reject(ErreurApi(0, 'RESEAU'));
    const rendu = await ouvrirRedaction();
    await ecrireReponse(rendu, 'Oui');
    fil = avecReponse('Oui');
    await toucher(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.publiee);
    expect(texteEcrit(rendu)).not.toContain(TX.nonConfirmee);
  });

  test('un co-enseignant a déjà répondu (409) : sa réponse s’affiche, la phrase le dit, le texte reste', async () => {
    reponse = () => Promise.reject(ErreurApi(409, 'QUESTION_DEJA_REPONDUE'));
    const rendu = await ouvrirRedaction();
    await ecrireReponse(rendu, 'Ma réponse');
    fil = avecReponse('Réponse du collègue', false, 'Collègue Fictif');
    await toucher(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.dejaRepondue);
    expect(texteEcrit(rendu)).toContain('Réponse du collègue');
    expect(champ(rendu, TX.reponse).props.value).toBe('Ma réponse');
  });

  test('un fil hors de la classe (404) dit « accès perdu »', async () => {
    client.planner.mockImplementation(() => Promise.reject(ErreurApi(404)));
    const rendu = await ouvrir(QuestionDeLaClasse, { classe: '3-10', fil: '7' });
    expect(texteEcrit(rendu)).toContain('Vous n’avez plus accès à cette classe.');
  });
});

test('côté étudiant, le fil montre la réponse de l’enseignant et son nom (écran inchangé)', async () => {
  fil = { ...avecReponse('Non, il reste le 12.', false, 'Prof Fictif'), auteur: { role: 'etudiant', est_moi: true, nom: null }, etat: 'votre_question_a_recu_une_reponse' };
  const rendu = await ouvrir(FilEtudiant, { classe: '3-10', fil: '7' });
  expect(texteEcrit(rendu)).toContain('Non, il reste le 12.');
  expect(texteEcrit(rendu)).toContain('Prof Fictif');
});
