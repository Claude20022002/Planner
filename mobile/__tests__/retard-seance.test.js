// Rôle : « Écrire au groupe » et « Prévenir le groupe d'un retard » dans les actions de la séance (MOB-16, lot 2) : conditions, heures proposées, texte prérempli, annonce au groupe sans e-mail, reçu, refus et erreurs avec la saisie gardée. Heure de l'école figée.
import { AccessibilityInfo } from 'react-native';
import { aujourdhui, dansJours } from '../../shared/dates.js';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

let session = null;
let maintenant = null;
const routeur = {};
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/hooks/useMaintenant', () => ({ __esModule: true, default: () => maintenant }));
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
jest.doMock('../src/classes/choix', () => ({ choisirPieceAnnonce: jest.fn(async () => null) }));
jest.doMock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur });

const client = require('../src/api/client');
const i18n = require('../src/i18n').default;
const ActionsSeance = require('../src/enseignant/seance/ActionsSeance').default;
const { heuresArrivee, peutPrevenirRetard, texteRetard } = require('../src/enseignant/seance/retard');
const { textesSeance } = require('../src/enseignant/seance/textes');
const { fr } = require('../src/classes/textes');

const TX = textesSeance('fr');
const TXC = fr.classes;
const ENSEIGNANT = { utilisateur: { id_user: 7 }, role: 'enseignant' };

const parJour = (iso, h, m) => {
  const [y, mo, d] = iso.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m, 0, 0);
};
const seance = (extra = {}) => {
  const date = extra.date ?? aujourdhui();
  return {
    id: 12, course: 'Cours fictif', courseType: 'TD', group: 'TD1', date,
    start: parJour(date, 9, 0), end: parJour(date, 10, 0), startLabel: '09:00', endLabel: '10:00',
    teacherId: 7, status: 'planifie', peutAppeler: false, raw: { id_cours: 3, id_groupe: 10 }, ...extra,
  };
};

let cibles;
let reponsePublication;
const bouton = (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  return trouves[trouves.length - 1];
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const publications = () => client.planner.mock.calls.filter(([c, o]) => c === '/annonces' && o?.method === 'POST');
const appuyer = async (rendu, libelle) => {
  await act(async () => bouton(rendu, libelle).props.onPress());
  await act(async () => {});
};
const ouvrirRetard = async (s = seance()) => {
  const fermer = jest.fn();
  const rendu = await monter(ActionsSeance, { seance: s, fermer });
  await appuyer(rendu, TX.prevenirRetard);
  return rendu;
};

beforeEach(() => {
  session = ENSEIGNANT;
  maintenant = parJour(aujourdhui(), 7, 0);
  i18n.changeLanguage('fr');
  cibles = { publics: ['etudiants'], groupes: [{ id: 10, nom: 'TD1' }] };
  reponsePublication = () => Promise.resolve({ id: 50, destinataires: 20 });
  client.planner.mockReset();
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/annonces/cibles') return Promise.resolve(cibles);
    if (chemin === '/annonces' && options.method === 'POST') return reponsePublication(options.body);
    return Promise.resolve([]);
  });
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('règles du retard', () => {
  test('heures proposées : début + 5, 10, 15, 20, 30 min, avant la fin', () => {
    expect(heuresArrivee(seance())).toEqual(['09:05', '09:10', '09:15', '09:20', '09:30']);
    expect(heuresArrivee(seance({ end: parJour(aujourdhui(), 9, 20) }))).toEqual(['09:05', '09:10', '09:15']);
    expect(heuresArrivee(seance({ start: null }))).toEqual([]);
  });

  test('le titulaire, le jour même, séance ni annulée ni terminée, groupe connu', () => {
    expect(peutPrevenirRetard(seance(), 7, maintenant)).toBe(true);
    expect(peutPrevenirRetard(seance(), 8, maintenant)).toBe(false);
    expect(peutPrevenirRetard(seance({ status: 'annule' }), 7, maintenant)).toBe(false);
    const demain = dansJours(1);
    expect(peutPrevenirRetard(seance({ date: demain, start: parJour(demain, 9, 0), end: parJour(demain, 10, 0) }), 7, maintenant)).toBe(false);
    expect(peutPrevenirRetard(seance(), 7, parJour(aujourdhui(), 10, 0))).toBe(false);
    expect(peutPrevenirRetard(seance({ raw: {} }), 7, maintenant)).toBe(false);
  });

  test('texte prérempli en français et en anglais', () => {
    expect(texteRetard(seance(), '09:15', 'fr')).toEqual({
      titre: 'Retard : Cours fictif',
      corps: 'J’arriverai vers 9\u00a0h\u00a015 pour la séance de 9\u00a0h. Merci de m’attendre.',
    });
    const en = texteRetard(seance(), '09:15', 'en');
    expect(en.titre).toBe('Late: Cours fictif');
    expect(en.corps).toMatch(/^I’ll arrive around .+ for the .+ class\. Please wait for me\.$/);
    expect(texteRetard(seance(), '', 'fr').corps).toBe('');
  });
});

describe('actions de la séance', () => {
  test('Écrire au groupe ferme la feuille et ouvre la classe sur Annonces, formulaire ouvert', async () => {
    const fermer = jest.fn();
    const rendu = await monter(ActionsSeance, { seance: seance(), fermer });
    await appuyer(rendu, TX.ecrireGroupe);
    expect(fermer).toHaveBeenCalled();
    expect(routeur.push).toHaveBeenLastCalledWith('/classes/3-10?partie=annonces&ecrire=1');
  });

  test('sans cours ni groupe connus : ni Écrire au groupe ni retard ; autre enseignant : Écrire au groupe sans retard', async () => {
    const sans = await monter(ActionsSeance, { seance: seance({ raw: {} }), fermer: jest.fn() });
    expect(bouton(sans, TX.ecrireGroupe)).toBeUndefined();
    expect(bouton(sans, TX.prevenirRetard)).toBeUndefined();
    session = { utilisateur: { id_user: 8 }, role: 'enseignant' };
    const autre = await monter(ActionsSeance, { seance: seance(), fermer: jest.fn() });
    expect(bouton(autre, TX.ecrireGroupe)).toBeDefined();
    expect(bouton(autre, TX.prevenirRetard)).toBeUndefined();
  });

  test('sans heure choisie : « Indiquez l’heure d’arrivée prévue. », aucun envoi', async () => {
    const rendu = await ouvrirRetard();
    await appuyer(rendu, TXC.publierAnnonce);
    expect(texteEcrit(rendu)).toContain(TX.heureRequise);
    expect(publications()).toHaveLength(0);
  });

  test('heure choisie : texte prérempli, annonce au groupe sans e-mail, reçu', async () => {
    const rendu = await ouvrirRetard();
    expect(bouton(rendu, TXC.courriel)).toBeUndefined();
    await appuyer(rendu, '9\u00a0h\u00a015');
    expect(champ(rendu, TXC.titreAnnonce).props.value).toBe('Retard : Cours fictif');
    expect(champ(rendu, TXC.texteAnnonce).props.value).toContain('9\u00a0h\u00a015');
    expect(texteEcrit(rendu)).toContain(TXC.publicAnnonce.replace('{{groupe}}', 'TD1'));
    await appuyer(rendu, TXC.publierAnnonce);
    expect(publications()[0][1].body).toMatchObject({ portee: 'groupe', id_cible: 10, public: 'etudiants', envoyer_email: false, titre: 'Retard : Cours fictif' });
    expect(texteEcrit(rendu)).toContain(TXC.annoncePubliee.replace('{{groupe}}', 'TD1'));
  });

  test('groupe non proposé par le serveur : la phrase du refus, pas d’heure à choisir', async () => {
    cibles = { publics: [], groupes: [] };
    const rendu = await ouvrirRetard();
    expect(texteEcrit(rendu)).toContain(TXC.refusGroupe);
    expect(bouton(rendu, '9\u00a0h\u00a015')).toBeUndefined();
  });

  test('réponse perdue : « n’a pas été confirmée », le texte et l’heure gardés', async () => {
    reponsePublication = () => Promise.reject(new client.ErreurApi(503, 'Indisponible'));
    const rendu = await ouvrirRetard();
    await appuyer(rendu, '9\u00a0h\u00a015');
    await act(async () => champ(rendu, TXC.texteAnnonce).props.onChangeText('Texte modifié'));
    await appuyer(rendu, TXC.publierAnnonce);
    expect(texteEcrit(rendu)).toContain(TXC.publicationNonConfirmee);
    expect(champ(rendu, TXC.texteAnnonce).props.value).toBe('Texte modifié');
  });
});
