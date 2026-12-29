// Rôle : devoirs de l'enseignant (MOB-16, lot 5a), interrupteur allumé pour le test : partie « Devoirs » de la classe, liste du groupe, serveur fermé, formulaire (groupe confirmé, champs requis, thème facultatif, date à venir), publication, énoncé joint ou en échec, refus et réponse perdue sans perte de saisie, fiche du devoir.
import { AccessibilityInfo, Alert } from 'react-native';
import { doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({ Authorization: 'Bearer jeton-fictif' }), renouvelerJetons: jest.fn(async () => false) };
});
jest.doMock('../src/config', () => ({ ...jest.requireActual('../src/config'), apiPlanner: () => 'https://ecole.exemple/api', configurationSure: () => true }));
jest.doMock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn(async () => 'octets-fictifs') }));
jest.doMock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const Picker = require('expo-document-picker');
const UneClasse = require('../src/app/classes/[classe]/index').default;
const DevoirsClasse = require('../src/app/classes/[classe]/devoirs').default;
const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const { fr } = require('../src/enseignant/devoirs/textes');
const { verifierEcheance } = require('../src/enseignant/choixDate');
const { dansJours, instantEcole } = require('../../shared/dates.js');

const TX = fr.devoirsEnseignant;
const JOUR = dansJours(3);
const ECHEANCE = instantEcole(JOUR, '23:59').toISOString();
const DEVOIR_10 = { id: 77, titre: 'TP réseaux', type: 'fichier', id_cours: 3, id_groupe: 10, date_limite: ECHEANCE, ouvert: true, rendus: 1, retards: 1, moyenne: null };
const DEVOIR_11 = { ...DEVOIR_10, id: 78, titre: 'Autre groupe', id_groupe: 11 };

let liste;
let creation;
let eleves;
let detail;
let sections;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/devoirs/fichiers') return typeof liste === 'function' ? liste() : Promise.resolve(liste);
    if (chemin === '/devoirs' && options.method === 'POST') return creation(options.body);
    if (chemin === '/devoirs/77/fichier') return Promise.resolve(detail);
    if (chemin === '/annonces/cibles') return Promise.resolve({ publics: [], groupes: [] });
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections });
    if (chemin.endsWith('/eleves')) return eleves();
    return Promise.resolve([]);
  });
};

// Envoi brut de l'énoncé : un faux XMLHttpRequest qui répond `statutEnvoi`
let statutEnvoi;
let envois;
class FauxXhr {
  constructor() {
    this.upload = { addEventListener: () => {} };
    envois.push(this);
  }
  open(methode, url) { Object.assign(this, { methode, url }); }
  setRequestHeader() {}
  send(corps) {
    this.corps = corps;
    this.status = statutEnvoi;
    this.responseText = JSON.stringify(statutEnvoi < 300 ? { nom: 'sujet.pdf' } : { message: 'Stockage indisponible' });
    Promise.resolve().then(() => this.onload());
  }
  abort() {}
}

const ErreurApi = (statut, message, code) => new client.ErreurApi(statut, message, code);
const appuyer = async (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  await act(async () => trouves[trouves.length - 1].props.onPress());
  await act(async () => {});
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const choisirJour = async (rendu, iso) => {
  const date = rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && String(n.props.libelle).startsWith(TX.dateLimite))[0];
  await act(async () => date.props.onChoisir(iso));
};
const postes = () => client.planner.mock.calls.filter(([c, o]) => c === '/devoirs' && o?.method === 'POST');

const ouvrir = (Ecran) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, { classe: '3-10' });
  return monter(Ecran);
};
const ouvrirDevoirs = () => ouvrir(DevoirsClasse);
const ouvrirFormulaire = () => ouvrir(DonnerDevoir);
/** Le devoir est publié : l'écran se referme, et la liste où l'on revient dit le reçu. */
const recuAuRetour = async () => {
  expect(routeur.back).toHaveBeenCalledTimes(1);
  return texteEcrit(await ouvrirDevoirs());
};
const remplir = async (rendu, { titre = 'TP réseaux', jour = JOUR } = {}) => {
  await act(async () => champ(rendu, TX.titre).props.onChangeText(titre));
  await act(async () => champ(rendu, TX.consigne).props.onChangeText('Rendre le schéma.'));
  if (jour) await choisirJour(rendu, jour);
};

beforeEach(() => {
  routeur.back.mockClear();
  client.planner.mockReset();
  liste = { data: [DEVOIR_10, DEVOIR_11] };
  eleves = () => Promise.resolve({ etudiants: [{ id_user: 1 }, { id_user: 2 }, { id_user: 3 }] });
  creation = () => Promise.resolve({ devoir: DEVOIR_10, notifies: 12 });
  detail = { devoir: DEVOIR_10, enonce: { nom: 'sujet.pdf', type_mime: 'application/pdf', taille: 2 * 1048576 }, copies: [] };
  statutEnvoi = 200;
  sections = [];
  envois = [];
  global.XMLHttpRequest = FauxXhr;
  Picker.getDocumentAsync.mockResolvedValue({ canceled: true });
  serveur();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('échéance', () => {
  const maintenant = new Date(`${JOUR}T08:00:00Z`);
  test('jour requis, passé, au-delà d’un an, et 23 h 59 par défaut', () => {
    expect(verifierEcheance({ jour: '' }, maintenant)).toEqual({ erreur: 'dateRequise' });
    expect(verifierEcheance({ jour: dansJours(-1, maintenant) }, maintenant)).toEqual({ erreur: 'datePassee' });
    expect(verifierEcheance({ jour: dansJours(400, maintenant) }, maintenant)).toEqual({ erreur: 'dateLoin' });
    expect(verifierEcheance({ jour: JOUR }, maintenant).instant.toISOString()).toBe(ECHEANCE);
  });
});

describe('partie Devoirs de la classe', () => {
  test('la page de la classe a une ligne « Devoirs » avec leur nombre, qui ouvre leur écran', async () => {
    Object.keys(parametres).forEach((k) => delete parametres[k]);
    Object.assign(parametres, { classe: '3-10' });
    const rendu = await monter(UneClasse);
    await appuyer(rendu, `${TX.partie}, 1`);
    expect(routeur.push).toHaveBeenCalledWith('/classes/3-10/devoirs');
  });

  test('« Donner un devoir » ouvre son écran ; la liste reste en place', async () => {
    const rendu = await ouvrirDevoirs();
    await appuyer(rendu, TX.donner);
    expect(routeur.push).toHaveBeenLastCalledWith('/classes/3-10/donner-devoir');
    expect(texteEcrit(rendu)).toContain('TP réseaux');
    expect(champ(rendu, TX.titre)).toBeUndefined();
  });

  test('la liste ne garde que les devoirs de ce groupe', async () => {
    const rendu = await ouvrirDevoirs();
    const texte = texteEcrit(rendu);
    expect(texte).toContain('TP réseaux');
    expect(texte).not.toContain('Autre groupe');
    expect(texte).toContain('1 copie rendue sur 3, dont 1 en retard');
    await appuyer(rendu, 'TP réseaux');
    expect(routeur.push).toHaveBeenCalledWith('/classe-enseignant/devoir/77');
  });

  test('effectif illisible : la ligne garde le nombre de copies', async () => {
    eleves = () => Promise.reject(ErreurApi(500, 'Panne'));
    const texte = texteEcrit(await ouvrirDevoirs());
    expect(texte).toContain('1 copie rendue, dont 1 en retard');
    expect(texte).not.toContain(' sur ');
  });

  test('liste vide, puis serveur fermé (503 DEVOIRS_FICHIER_FERMES)', async () => {
    liste = { data: [DEVOIR_11] };
    expect(texteEcrit(await ouvrirDevoirs())).toContain(TX.vide);
    liste = () => Promise.reject(ErreurApi(503, 'Les devoirs avec fichier sont indisponibles pour le moment', 'DEVOIRS_FICHIER_FERMES'));
    expect(texteEcrit(await ouvrirDevoirs())).toContain(TX.ferme);
  });
});

describe('donner un devoir', () => {
  test('le groupe est confirmé avant l’envoi ; titre et date requis, date passée refusée, sans appel au serveur', async () => {
    const rendu = await ouvrirFormulaire();
    expect(texteEcrit(rendu)).toContain(TX.confirmation.replace('{{groupe}}', 'TD1'));
    await appuyer(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.titreRequis);
    expect(texteEcrit(rendu)).toContain(TX.dateRequise);
    await act(async () => champ(rendu, TX.titre).props.onChangeText('TP'));
    await choisirJour(rendu, dansJours(-1));
    await appuyer(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.datePassee);
    expect(postes()).toHaveLength(0);
  });

  test('publie au groupe avec la date à l’heure de l’école, puis montre le reçu', async () => {
    const rendu = await ouvrirFormulaire();
    await remplir(rendu);
    await appuyer(rendu, TX.publier);
    expect(postes()[0][1].body).toEqual({ type: 'fichier', titre: 'TP réseaux', consignes: 'Rendre le schéma.', id_cours: 3, id_groupe: 10, date_limite: ECHEANCE, regle_retard: 'accepter' });
    expect(await recuAuRetour()).toContain(TX.publie.replace('{{groupe}}', 'TD1'));
    expect(envois).toHaveLength(0);
  });

  test('le thème est facultatif : proposé avec les sections de la classe, « Sans thème » au départ, envoyé une fois choisi', async () => {
    sections = [{ id_section: 5, titre: 'Requêtes', supports: [] }, { id_section: 6, titre: 'Jointures', supports: [] }];
    const rendu = await ouvrirFormulaire();
    await remplir(rendu);
    await appuyer(rendu, TX.plusOptions);
    const coche = () => parRole(rendu, 'radio').filter((n) => n.props.accessibilityState.checked).map((n) => n.props.accessibilityLabel);
    expect(coche()).toContain(TX.sansTheme);
    await appuyer(rendu, 'Jointures');
    expect(coche()).toContain('Jointures');
    expect(coche()).not.toContain(TX.sansTheme);
    await appuyer(rendu, TX.publier);
    expect(postes()[0][1].body).toMatchObject({ id_section: 6 });
  });

  test('une classe sans section : pas de choix de thème', async () => {
    const rendu = await ouvrirFormulaire();
    await appuyer(rendu, TX.plusOptions);
    expect(texteEcrit(rendu)).not.toContain(TX.sansTheme);
  });

  test('l’énoncé choisi part en PUT brut après la création', async () => {
    Picker.getDocumentAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///sujet.pdf', name: 'sujet.pdf', mimeType: 'application/pdf', size: 1024 }] });
    const rendu = await ouvrirFormulaire();
    await remplir(rendu);
    await appuyer(rendu, TX.joindreEnonce);
    expect(texteEcrit(rendu)).toContain('sujet.pdf (1 Ko)');
    await appuyer(rendu, TX.publier);
    expect(envois[0]).toMatchObject({ methode: 'PUT', url: 'https://ecole.exemple/api/devoirs/77/enonce?nom=sujet.pdf', corps: 'octets-fictifs' });
    expect(await recuAuRetour()).toContain(TX.publie.replace('{{groupe}}', 'TD1'));
  });

  test('énoncé refusé après la création : le reçu dit que le devoir existe sans énoncé', async () => {
    Picker.getDocumentAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///sujet.pdf', name: 'sujet.pdf', mimeType: 'application/pdf', size: 1024 }] });
    statutEnvoi = 503;
    const rendu = await ouvrirFormulaire();
    await remplir(rendu);
    await appuyer(rendu, TX.joindreEnonce);
    await appuyer(rendu, TX.publier);
    expect(await recuAuRetour()).toContain(TX.publieSansEnonce.replace('{{groupe}}', 'TD1'));
  });

  test('refus du serveur (400) : sa phrase, et la saisie reste', async () => {
    creation = () => Promise.reject(ErreurApi(400, 'Ce groupe ne suit pas ce module'));
    const rendu = await ouvrirFormulaire();
    await remplir(rendu);
    await appuyer(rendu, TX.publier);
    expect(champ(rendu, TX.titre).props.value).toBe('TP réseaux');
    expect(routeur.back).not.toHaveBeenCalled();
  });

  test('réponse perdue : le devoir retrouvé dans la liste donne le reçu ; sinon « non confirmée », saisie gardée', async () => {
    creation = () => Promise.reject(ErreurApi(0, 'Réseau indisponible', 'RESEAU'));
    let rendu = await ouvrirFormulaire();
    await remplir(rendu);
    await appuyer(rendu, TX.publier);
    expect(await recuAuRetour()).toContain(TX.publie.replace('{{groupe}}', 'TD1'));

    rendu = await ouvrirFormulaire();
    await remplir(rendu, { titre: 'Nouveau TP' });
    await appuyer(rendu, TX.publier);
    expect(texteEcrit(rendu)).toContain(TX.nonConfirme);
    expect(champ(rendu, TX.titre).props.value).toBe('Nouveau TP');
  });

  test('un titre et une date suffisent ; énoncé après la consigne, options fermées et résumées', async () => {
    const rendu = await ouvrirFormulaire();
    const texte = texteEcrit(rendu);
    const places = [TX.titre, TX.consigne, TX.joindreEnonce, TX.dateLimite, TX.plusOptions, TX.publier].map((x) => texte.indexOf(x));
    expect(places).toEqual([...places].sort((x, y) => x - y));
    expect(texte).toContain(TX.resume.accepter);
    expect(texte).not.toContain(TX.apresLimite);
    await act(async () => champ(rendu, TX.titre).props.onChangeText('TP'));
    await choisirJour(rendu, JOUR);
    await appuyer(rendu, TX.publier);
    expect(postes()).toHaveLength(1);
  });

  describe('quitter', () => {
    const quitter = async () => {
      const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
      const repeat = jest.fn();
      await act(async () => routeur.retenue({ repeat }));
      const [question, , boutons] = alerte.mock.calls[0];
      return { question, boutons, repeat };
    };

    test('sans saisie, rien n’est demandé', async () => {
      await ouvrirFormulaire();
      expect(routeur.retenue).toBeNull();
    });

    test.each([
      ['titre', async (rendu) => act(async () => champ(rendu, TX.titre).props.onChangeText('TP'))],
      ['date', async (rendu) => choisirJour(rendu, JOUR)],
      ['option', async (rendu) => { await appuyer(rendu, TX.plusOptions); await appuyer(rendu, TX.regles.fermer); }],
    ])('%s saisi : la question, « Continuer » ne quitte pas, « Quitter » quitte', async (_nom, saisir) => {
      const rendu = await ouvrirFormulaire();
      await saisir(rendu);
      const { question, boutons, repeat } = await quitter();
      expect(question).toBe('Quitter sans donner ce devoir ?');
      expect(boutons.map((b) => b.text)).toEqual(['Continuer', 'Quitter']);
      expect(boutons[0].onPress).toBeUndefined();
      expect(repeat).not.toHaveBeenCalled();
      await act(async () => boutons[1].onPress());
      expect(repeat).toHaveBeenCalledTimes(1);
      expect(routeur.retenue).toBeNull();
    });

    test('pendant l’envoi et après, rien n’est demandé ; un refus redemande', async () => {
      let repondre;
      creation = () => new Promise((_resoudre, rejeter) => { repondre = rejeter; });
      const rendu = await ouvrirFormulaire();
      await remplir(rendu);
      expect(routeur.retenue).not.toBeNull();
      await appuyer(rendu, TX.publier);
      expect(routeur.retenue).toBeNull();
      await act(async () => repondre(ErreurApi(400, 'Refus')));
      expect(routeur.retenue).not.toBeNull();
      creation = () => Promise.resolve({ devoir: DEVOIR_10 });
      await appuyer(rendu, TX.publier);
      expect(routeur.retenue).toBeNull();
      expect(routeur.back).toHaveBeenCalledTimes(1);
    });

    test('écran quitté pendant l’envoi : il ne referme pas l’écran suivant', async () => {
      let repondre;
      creation = () => new Promise((resoudre) => { repondre = resoudre; });
      const rendu = await ouvrirFormulaire();
      await remplir(rendu);
      await appuyer(rendu, TX.publier);
      await act(async () => rendu.unmount());
      await act(async () => repondre({ devoir: DEVOIR_10 }));
      expect(routeur.back).not.toHaveBeenCalled();
      expect(texteEcrit(await ouvrirDevoirs())).toContain(TX.publie.replace('{{groupe}}', 'TD1'));
    });
  });
});

describe('fiche du devoir', () => {
  const ouvrirFiche = async () => {
    Object.keys(parametres).forEach((k) => delete parametres[k]);
    Object.assign(parametres, { id: '77' });
    return monter(FicheDevoir);
  };

  test('échéance, consigne et énoncé avec son poids', async () => {
    detail = { ...detail, devoir: { ...DEVOIR_10, consignes: 'Rendre le schéma.' } };
    const texte = texteEcrit(await ouvrirFiche());
    expect(texte).toContain('Rendre le schéma.');
    expect(texte).toContain('sujet.pdf (2,0 Mo)');
  });

  test('sans énoncé : « Joindre l’énoncé » l’envoie et relit la fiche', async () => {
    detail = { ...detail, enonce: null };
    Picker.getDocumentAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///sujet.pdf', name: 'sujet.pdf', mimeType: 'application/pdf', size: 1024 }] });
    const rendu = await ouvrirFiche();
    expect(texteEcrit(rendu)).toContain(TX.sansEnonce);
    await appuyer(rendu, TX.joindreEnonce);
    expect(envois[0].url).toBe('https://ecole.exemple/api/devoirs/77/enonce?nom=sujet.pdf');
    expect(texteEcrit(rendu)).toContain(TX.enonceJoint);
  });
});
