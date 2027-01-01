// Rôle : annonces du groupe depuis la fiche de classe (MOB-16, lot 2) : public confirmé par les cibles du serveur, groupe non proposé, reçu, refus et réponse perdue sans perte de saisie ni double publication, champs requis, ouverture par l'adresse.
import { AccessibilityInfo } from 'react-native';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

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
jest.doMock('../src/classes/choix', () => ({ choisirPieceAnnonce: jest.fn(async () => null), choisirFichiersSupports: jest.fn() }));
jest.doMock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const AnnoncesDeLaClasse = require('../src/app/classes/[classe]/annonces').default;
const { fr } = require('../src/classes/textes');
const { retrouverPublication, groupePublie } = require('../src/classes/cibles');

const TX = fr.classes;
const PUBLIC = TX.publicAnnonce.replace('{{groupe}}', 'TD1 serveur');
const RECU = TX.annoncePubliee.replace('{{groupe}}', 'TD1 serveur');
const CIBLES_OK = { publics: ['etudiants'], groupes: [{ id: 10, nom: 'TD1 serveur' }, { id: 11, nom: 'TD2' }] };

let cibles;
let envoyees;
let reponsePublication;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/annonces/cibles') return typeof cibles === 'function' ? cibles() : Promise.resolve(cibles);
    if (chemin === '/annonces/envoyees') return Promise.resolve(envoyees);
    if (chemin === '/annonces' && options.method === 'POST') return reponsePublication(options.body);
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Cours fictif', nom_groupe: 'TD1' }, sections: [] });
    if (chemin.endsWith('/eleves')) return Promise.resolve({ etudiants: [] });
    return Promise.resolve([]);
  });
};

/** Appui qui porte exactement cette étiquette, le plus profond */
const bouton = (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  return trouves[trouves.length - 1];
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const appels = (chemin, methode) => client.planner.mock.calls.filter(([c, o]) => c === chemin && (!methode || o?.method === methode));

const ouvrirAnnonces = async (params = {}) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, { classe: '3-10', ...params });
  return monter(AnnoncesDeLaClasse);
};
const ecrire = async (rendu, titre, corps) => {
  await act(async () => champ(rendu, TX.titreAnnonce).props.onChangeText(titre));
  await act(async () => champ(rendu, TX.texteAnnonce).props.onChangeText(corps));
};
const publier = async (rendu) => {
  await act(async () => bouton(rendu, TX.publierAnnonce).props.onPress());
  await act(async () => {});
};
const ouvrirFormulaire = async (rendu) => {
  await act(async () => bouton(rendu, TX.nouvelleAnnonce).props.onPress());
};

beforeEach(() => {
  client.planner.mockReset();
  cibles = CIBLES_OK;
  envoyees = [];
  reponsePublication = () => Promise.resolve({ id: 40, destinataires: 12 });
  serveur();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('cibles du serveur', () => {
  test('groupe proposé, non proposé, interrupteur fermé, cibles illisibles', () => {
    expect(groupePublie(CIBLES_OK, '10')).toEqual({ id: 10, nom: 'TD1 serveur' });
    expect(groupePublie(CIBLES_OK, 12)).toBeNull();
    expect(groupePublie({ publics: [], groupes: CIBLES_OK.groupes }, 10)).toBeNull();
    expect(groupePublie(undefined, 10)).toBeUndefined();
  });

  test('une annonce retrouvée doit avoir le même titre, ce groupe et moins de 10 minutes', () => {
    const maintenant = new Date('2026-12-24T10:00:00Z');
    const liste = [
      { id: 1, titre: 'Salle', cible: 'Groupe TD2', date: '2026-12-24T09:59:00Z' },
      { id: 2, titre: 'Salle', cible: 'Groupe TD1 serveur', date: '2026-12-24T09:40:00Z' },
      { id: 3, titre: 'Salle', cible: 'Groupe TD1 serveur', date: '2026-12-24T09:58:00Z' },
    ];
    expect(retrouverPublication(liste, { titre: 'Salle', nomGroupe: 'TD1 serveur', maintenant })?.id).toBe(3);
    expect(retrouverPublication(liste, { titre: 'Autre', nomGroupe: 'TD1 serveur', maintenant })).toBeNull();
    // La même annonce, publiée à l'instant pour un groupe dont le nom commence pareil
    expect(retrouverPublication([{ ...liste[2], cible: 'Groupe TD10' }], { titre: 'Salle', nomGroupe: 'TD1', maintenant })).toBeNull();
  });
});

describe('écran Annonces', () => {
  test('le formulaire confirme le public avec le nom du groupe donné par le serveur, puis publie et montre le reçu', async () => {
    const rendu = await ouvrirAnnonces();
    await ouvrirFormulaire(rendu);
    expect(texteEcrit(rendu)).toContain(PUBLIC);
    await ecrire(rendu, 'Salle changée', 'Le TD passe en B12.');
    await publier(rendu);
    expect(appels('/annonces', 'POST')[0][1].body).toEqual({
      titre: 'Salle changée', corps: 'Le TD passe en B12.', portee: 'groupe', id_cible: 10, public: 'etudiants', envoyer_email: false,
    });
    expect(texteEcrit(rendu)).toContain(RECU);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(RECU);
    expect(champ(rendu, TX.titreAnnonce)).toBeUndefined();
  });

  test('groupe absent des cibles, ou interrupteur fermé : pas de bouton, la phrase du refus, la liste visible', async () => {
    envoyees = [{ id: 5, titre: 'Ancienne annonce', cible: 'Groupe TD1', date: '2026-12-01T08:00:00Z' }];
    for (const refus of [{ publics: ['etudiants'], groupes: [{ id: 11, nom: 'TD2' }] }, { publics: [], groupes: [] }]) {
      cibles = refus;
      const rendu = await ouvrirAnnonces();
      expect(bouton(rendu, TX.nouvelleAnnonce)).toBeUndefined();
      expect(texteEcrit(rendu)).toContain(TX.refusGroupe);
      expect(texteEcrit(rendu)).toContain('Ancienne annonce');
    }
  });

  test('cibles illisibles : le bouton reste, la confirmation prend le nom du groupe de la fiche', async () => {
    cibles = () => Promise.reject(new client.ErreurApi(0, 'réseau'));
    const rendu = await ouvrirAnnonces();
    await ouvrirFormulaire(rendu);
    expect(texteEcrit(rendu)).toContain(TX.publicAnnonce.replace('{{groupe}}', 'TD1'));
  });

  test('titre et message vides : les deux phrases, aucun envoi', async () => {
    const rendu = await ouvrirAnnonces();
    await ouvrirFormulaire(rendu);
    await publier(rendu);
    expect(texteEcrit(rendu)).toContain(TX.titreRequis);
    expect(texteEcrit(rendu)).toContain(TX.messageRequis);
    expect(appels('/annonces', 'POST')).toHaveLength(0);
  });

  test('403 à l’envoi : la phrase du refus, la saisie gardée', async () => {
    reponsePublication = () => Promise.reject(new client.ErreurApi(403, 'Interdit'));
    const rendu = await ouvrirAnnonces();
    await ouvrirFormulaire(rendu);
    await ecrire(rendu, 'Rappel', 'Devoir demain.');
    await publier(rendu);
    expect(texteEcrit(rendu)).toContain(TX.refusGroupe);
    expect(champ(rendu, TX.titreAnnonce).props.value).toBe('Rappel');
    expect(texteEcrit(rendu)).not.toContain(RECU);
  });

  test('réponse perdue : « n’a pas été confirmée », la saisie gardée ; retrouvée dans les envois : le reçu, sans second envoi', async () => {
    reponsePublication = () => Promise.reject(new client.ErreurApi(502, 'Passerelle'));
    const rendu = await ouvrirAnnonces();
    await ouvrirFormulaire(rendu);
    await ecrire(rendu, 'Rappel', 'Devoir demain.');
    await publier(rendu);
    expect(texteEcrit(rendu)).toContain(TX.publicationNonConfirmee);
    expect(champ(rendu, TX.texteAnnonce).props.value).toBe('Devoir demain.');

    envoyees = [{ id: 41, titre: 'Rappel', cible: 'Groupe TD1 serveur', date: new Date().toISOString() }];
    reponsePublication = () => Promise.reject(new TypeError('Network request failed'));
    await publier(rendu);
    expect(texteEcrit(rendu)).toContain(RECU);
    expect(appels('/annonces', 'POST')).toHaveLength(2);
  });

  test('?ecrire=1 : le formulaire est ouvert ; sans paramètre : le bouton', async () => {
    const directe = await ouvrirAnnonces({ ecrire: '1' });
    expect(champ(directe, TX.titreAnnonce)).toBeDefined();
    const normale = await ouvrirAnnonces();
    expect(champ(normale, TX.titreAnnonce)).toBeUndefined();
    expect(bouton(normale, TX.nouvelleAnnonce)).toBeDefined();
  });

  test('la liste ne prend pas les annonces d’un groupe dont le nom commence pareil', async () => {
    envoyees = [{ id: 1, titre: 'Pour TD1', cible: 'Groupe TD1', date: '2026-12-01T08:00:00Z' }, { id: 2, titre: 'Pour TD10', cible: 'Groupe TD10', date: '2026-12-01T08:00:00Z' }];
    const rendu = await ouvrirAnnonces();
    expect(texteEcrit(rendu)).toContain('Pour TD1');
    expect(texteEcrit(rendu)).not.toContain('Pour TD10');
  });
});
