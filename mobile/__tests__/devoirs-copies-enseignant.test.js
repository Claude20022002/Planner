// Rôle : copies d'un devoir côté enseignant (MOB-16, lot 5b), interrupteur allumé pour le test : états des copies, note sur 20 (virgule, bornes), liste d'une ligne par étudiant, effet écrit avant « Publier la note », rendu papier noté sans fichier, refus et réponse perdue, sortie avec une note non publiée.
import { AccessibilityInfo, Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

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
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn(async () => false) };
});
jest.doMock('../src/enseignant/devoirs/LireCopie', () => ({ __esModule: true, default: () => 'la-copie' }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const UneCopie = require('../src/app/classe-enseignant/devoir/copie/[etudiant]').default;
const { fr } = require('../src/enseignant/devoirs/textes');
const { etatCopie, lireNote, trierCopies } = require('../src/enseignant/devoirs/etats');

const TX = fr.devoirsEnseignant;
const DEVOIR = { id: 77, titre: 'TP réseaux', id_cours: 3, id_groupe: 10, date_limite: '2027-01-15T22:59:00.000Z', ouvert: true };
const PDF = { nom: 'copie.pdf', type_mime: 'application/pdf', taille: 1048576 };
const ALICE = { id_user: 11, nom: 'Martin', prenom: 'Alice', fichier: PDF, rendu: { note: null, commentaire: null, en_retard: false, mode_rendu: 'fichier', rendu_le: '2027-01-10T10:00:00Z' } };
const BRUNO = { id_user: 12, nom: 'Durand', prenom: 'Bruno', fichier: null, rendu: null };
const CHLOE = { id_user: 13, nom: 'Petit', prenom: 'Chloé', fichier: PDF, rendu: { note: 15.5, commentaire: 'Bien', en_retard: true, mode_rendu: 'fichier', rendu_le: '2027-01-16T10:00:00Z' } };

let detail;
let note;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/devoirs/77/fichier') return Promise.resolve(detail);
    if (/^\/devoirs\/77\/copies\/\d+\/note$/.test(chemin) && options.method === 'PUT') return note(options.body);
    return Promise.resolve(null);
  });
};

const ErreurApi = (statut, message) => new client.ErreurApi(statut, message);
const appuyer = async (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  await act(async () => trouves[trouves.length - 1].props.onPress());
  await act(async () => {});
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
/** Facultative tant que la copie n'est pas notée (COU-18) */
const champNote = (rendu) => champ(rendu, TX.noteFacultative) ?? champ(rendu, TX.note);
const notes = () => client.planner.mock.calls.filter(([c, o]) => c.endsWith('/note') && o?.method === 'PUT');
const ouvrir = () => { Object.assign(parametres, { id: '77' }); return monter(FicheDevoir); };
const ouvrirCopie = (id) => { Object.assign(parametres, { devoir: '77', etudiant: String(id) }); return monter(UneCopie); };
const ecrire = (rendu, libelle, valeur) => act(async () => champ(rendu, libelle).props.onChangeText(valeur));
const ecrireNote = (rendu, valeur) => act(async () => champNote(rendu).props.onChangeText(valeur));
const noter = async (id, valeur, commentaire) => {
  const rendu = await ouvrirCopie(id);
  await ecrireNote(rendu, valeur);
  if (commentaire !== undefined) await ecrire(rendu, TX.commentaire, commentaire);
  return rendu;
};

beforeEach(() => {
  client.planner.mockReset();
  detail = { devoir: DEVOIR, enonce: null, copies: [BRUNO, CHLOE, ALICE] };
  note = (corps) => Promise.resolve({ id_user: 11, ...corps, mode_rendu: 'fichier', en_retard: false });
  serveur();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('règles des copies', () => {
  test('états : rendu, en retard, rendu papier, non rendu', () => {
    expect(etatCopie(ALICE)).toBe('rendu');
    expect(etatCopie(CHLOE)).toBe('retard');
    expect(etatCopie(BRUNO)).toBe('nonRendu');
    expect(etatCopie({ ...BRUNO, rendu: { note: 12, mode_rendu: 'papier' } })).toBe('papier');
  });

  test('note : 0 et 20, virgule ou point, deux décimales au plus', () => {
    expect(lireNote('0')).toEqual({ note: 0 });
    expect(lireNote('20')).toEqual({ note: 20 });
    expect(lireNote(' 12,5 ')).toEqual({ note: 12.5 });
    expect(lireNote('12.25')).toEqual({ note: 12.25 });
    for (const faux of ['', 'abc', '20,5', '-1', '12.345', '100']) expect(lireNote(faux)).toEqual({ erreur: 'noteBornes' });
  });

  test('ordre : les copies remises et pas encore notées d’abord, puis par nom', () => {
    expect(trierCopies([BRUNO, CHLOE, ALICE]).map((c) => c.id_user)).toEqual([11, 12, 13]);
  });
});

describe('fiche du devoir : copies', () => {
  test('combien ont rendu, sur combien, et combien en retard ; chaque étudiant avec le moment de sa remise et sa note', async () => {
    const texte = texteEcrit(await ouvrir());
    expect(texte).toContain('2 copies rendues sur 3, dont 1 en retard');
    expect(texte).toMatch(/Alice Martin Rendu 10 janv\., [^,]+ /);
    expect(texte).toMatch(/Chloé Petit En retard 16 janv\., [^,]+, 12 heures de retard, 15,5 \/ 20/);
    expect(texte).toMatch(/Bruno Durand Non rendu/);
    expect(texte).not.toContain(TX.sansFichier); // la pastille le dit déjà
    expect(texte.indexOf('Alice Martin')).toBeLessThan(texte.indexOf('Bruno Durand'));
  });

  test('aucune copie reçue, puis aucun étudiant', async () => {
    detail = { ...detail, copies: [BRUNO] };
    expect(texteEcrit(await ouvrir())).toContain('0 copie rendue sur 1');
    detail = { ...detail, copies: [] };
    expect(texteEcrit(await ouvrir())).toContain(TX.aucunEtudiant);
  });

  test('une ligne par étudiant, lue d’un bloc, ouvre sa copie', async () => {
    const rendu = await ouvrir();
    const lignes = parEtiquette(rendu, /Alice Martin|Bruno Durand|Chloé Petit/);
    expect(lignes.length).toBe(3);
    expect(lignes[2].props.accessibilityLabel).toMatch(/^Chloé Petit, En retard, 16 janv\., .+, 15,5 \/ 20$/);
    await appuyer(rendu, lignes[0].props.accessibilityLabel);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/classe-enseignant/devoir/copie/[etudiant]', params: { etudiant: '11', devoir: '77' } });
  });
});

describe('pastille d’une copie', () => {
  const { THEMES } = require('../src/theme');
  const { contraste } = require('../../shared/couleurs.js');
  const { couleursCopie, SIGNES } = require('../src/enseignant/devoirs/PastilleCopie');

  test('un signe et un mot par état, lisibles en clair et en sombre', () => {
    expect(Object.keys(SIGNES).sort()).toEqual(Object.keys(TX.etats).sort());
    expect(new Set(['rendu', 'retard', 'nonRendu'].map((e) => SIGNES[e].icone)).size).toBe(3);
    for (const theme of Object.values(THEMES)) {
      const vus = ['rendu', 'retard', 'nonRendu'].map((etat) => couleursCopie(theme, etat));
      expect(new Set(vus.map((c) => c.texte)).size).toBe(3);
      for (const { texte, fond } of vus) expect(contraste(texte, fond)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('noter une copie', () => {
  test('l’effet est écrit avant le bouton ; une note hors bornes est refusée sans appel', async () => {
    const rendu = await noter(11, '20,5');
    const texte = texteEcrit(rendu);
    expect(texte.indexOf(TX.effetNote)).toBeGreaterThan(-1);
    expect(texte.indexOf(TX.effetNote)).toBeLessThan(texte.indexOf(TX.publierNote));
    await appuyer(rendu, TX.publierNote);
    expect(texteEcrit(rendu)).toContain(TX.noteBornes);
    expect(notes()).toHaveLength(0);
  });

  test('publie 14,5 avec le commentaire, montre le reçu, puis laisse corriger', async () => {
    const rendu = await noter(11, '14,5', ' Bon schéma. ');
    await appuyer(rendu, TX.publierNote);
    expect(notes()[0]).toEqual(['/devoirs/77/copies/11/note', { method: 'PUT', body: { note: 14.5, commentaire: 'Bon schéma.' } }]);
    expect(texteEcrit(rendu)).toContain(TX.notePubliee);
    expect(texteEcrit(rendu)).toContain('14,5 / 20');
    expect(champNote(rendu)).toBeUndefined();
    await appuyer(rendu, TX.corrigerNote);
    expect(champNote(rendu).props.value).toBe('14,5');
    expect(champ(rendu, TX.commentaire).props.value).toBe('Bon schéma.');
  });

  test('un étudiant sans fichier se note aussi (rendu papier)', async () => {
    const rendu = await ouvrirCopie(12);
    expect(texteEcrit(rendu)).not.toContain('la-copie');
    expect(bouton(rendu, TX.delaiPour.replace('{{nom}}', 'Bruno Durand'))).toBeTruthy();
    await appuyer(rendu, TX.noterCopie);
    await ecrireNote(rendu, '12');
    await appuyer(rendu, TX.publierNote);
    expect(notes()[0][0]).toBe('/devoirs/77/copies/12/note');
    expect(notes()[0][1].body).toEqual({ note: 12, commentaire: null });
  });

  test('une note déjà donnée est reprise dans la saisie', async () => {
    const rendu = await ouvrirCopie(13);
    expect(champNote(rendu).props.value).toBe('15,5');
    expect(champ(rendu, TX.commentaire).props.value).toBe('Bien');
  });

  test('refus du serveur et réponse perdue : la saisie reste', async () => {
    note = () => Promise.reject(ErreurApi(403, 'Ce devoir n’est pas dans vos classes'));
    const rendu = await noter(11, '14');
    await appuyer(rendu, TX.publierNote);
    expect(champNote(rendu).props.value).toBe('14');
    expect(texteEcrit(rendu)).not.toContain(TX.notePubliee);
    note = () => Promise.reject(ErreurApi(0, 'Réseau indisponible'));
    await appuyer(rendu, TX.publierNote);
    expect(texteEcrit(rendu)).toContain(TX.noteNonConfirmee);
    expect(champNote(rendu).props.value).toBe('14');
  });

  test('quitter avec une note non publiée se confirme ; publiée ou inchangée, non', async () => {
    const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const rendu = await ouvrirCopie(13);
    expect(routeur.retenue).toBeNull();
    await ecrire(rendu, TX.commentaire, 'Très bien');
    await act(async () => routeur.retenue({ repeat: jest.fn() }));
    expect(alerte.mock.calls[0][0]).toBe('Quitter sans publier cette note ?');
    await appuyer(rendu, TX.publierNote);
    expect(texteEcrit(rendu)).toContain(TX.notePubliee);
    expect(routeur.retenue).toBeNull();
  });
});

describe('les copies une à une', () => {
  const DINA = { ...ALICE, id_user: 14, nom: 'Zidane', prenom: 'Dina' };
  const publier = async (rendu, valeur) => {
    await ecrireNote(rendu, valeur);
    await appuyer(rendu, TX.publierNote);
  };

  test('« Copie suivante » seulement après la note, dans l’ordre de l’ouverture ; après la dernière, la liste', async () => {
    detail = { ...detail, copies: [DINA, BRUNO, CHLOE, ALICE] };
    routeur.back.mockClear();
    const rendu = await ouvrirCopie(11);
    expect(bouton(rendu, TX.copieSuivante)).toBeFalsy();
    await publier(rendu, '14');
    expect(texteEcrit(rendu)).toContain('Alice Martin');
    await appuyer(rendu, TX.copieSuivante);
    expect(texteEcrit(rendu)).toContain('Dina Zidane');
    expect(texteEcrit(rendu)).not.toContain('Alice Martin');
    expect(texteEcrit(rendu)).not.toContain(TX.notePubliee);
    expect(champNote(rendu).props.value).toBe('');
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenLastCalledWith('Dina Zidane');
    await publier(rendu, '9');
    expect(notes().map(([chemin]) => chemin)).toEqual(['/devoirs/77/copies/11/note', '/devoirs/77/copies/14/note']);
    // Bruno n'a rien rendu et Chloé est déjà notée : plus rien à noter
    expect(bouton(rendu, TX.copieSuivante)).toBeFalsy();
    await appuyer(rendu, TX.retourCopies);
    expect(routeur.back).toHaveBeenCalledTimes(1);
    // La suite n'a pas demandé de relire le devoir
    expect(client.planner.mock.calls.filter(([c]) => c === '/devoirs/77/fichier')).toHaveLength(1);
  });

  test('ouverte au milieu de la liste, la suite reprend les copies d’avant', async () => {
    detail = { ...detail, copies: [DINA, ALICE] };
    const rendu = await ouvrirCopie(14);
    await publier(rendu, '9');
    await appuyer(rendu, TX.copieSuivante);
    expect(texteEcrit(rendu)).toContain('Alice Martin');
  });

  test('étudiant absent du devoir, ou lecture en échec : l’écran le dit', async () => {
    expect(texteEcrit(await ouvrirCopie(99))).toContain(TX.copieIntrouvable);
    client.planner.mockRejectedValueOnce(ErreurApi(500, 'Panne'));
    const rendu = await ouvrirCopie(11);
    expect(texteEcrit(rendu)).toContain(TX.echec);
    await appuyer(rendu, 'Réessayer');
    expect(champNote(rendu)).toBeTruthy();
  });
});
