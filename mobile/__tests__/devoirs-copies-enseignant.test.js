// Rôle : copies d'un devoir côté enseignant (MOB-16, lot 5b), interrupteur allumé pour le test : états des copies, note sur 20 (virgule, bornes), effet écrit avant « Publier la note », rendu papier noté sans fichier, refus et réponse perdue, ouverture d'une copie par l'aperçu, jamais par le navigateur.
import { AccessibilityInfo, Linking } from 'react-native';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = { id: '77' };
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
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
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
let lien;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/devoirs/77/fichier') return Promise.resolve(detail);
    if (/^\/devoirs\/77\/copies\/\d+\/note$/.test(chemin) && options.method === 'PUT') return note(options.body);
    if (/^\/devoirs\/77\/copies\/\d+$/.test(chemin)) return lien();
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
const notes = () => client.planner.mock.calls.filter(([c, o]) => c.endsWith('/note') && o?.method === 'PUT');
const ouvrir = () => monter(FicheDevoir);
const noter = async (rendu, nom, valeur, commentaire) => {
  await appuyer(rendu, TX.noterCopieDe.replace('{{nom}}', nom));
  await act(async () => champ(rendu, TX.note).props.onChangeText(valeur));
  if (commentaire !== undefined) await act(async () => champ(rendu, TX.commentaire).props.onChangeText(commentaire));
};

beforeEach(() => {
  client.planner.mockReset();
  detail = { devoir: DEVOIR, enonce: null, copies: [BRUNO, CHLOE, ALICE] };
  note = (corps) => Promise.resolve({ id_user: 11, ...corps, mode_rendu: 'fichier', en_retard: false });
  lien = () => Promise.resolve({ url: 'https://stockage.exemple/copie.pdf?signature=fictive', nom: 'copie.pdf', taille: 1048576 });
  serveur();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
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
  test('combien ont rendu, sur combien, et combien en retard ; chaque étudiant avec le moment de sa remise, sa note et le poids de sa copie', async () => {
    const texte = texteEcrit(await ouvrir());
    expect(texte).toContain('2 copies rendues sur 3, dont 1 en retard');
    expect(texte).toMatch(/Rendu le 10 janv\., [^,]+, à temps/);
    expect(texte).toMatch(/Rendu le 16 janv\., [^,]+, en retard de 12 heures, 15,5 \/ 20/);
    expect(texte).toContain(`${TX.etats.nonRendu}, ${TX.sansFichier}`);
    expect(texte).toContain('Télécharger (1,0 Mo)');
  });

  test('aucune copie reçue, puis aucun étudiant', async () => {
    detail = { ...detail, copies: [BRUNO] };
    expect(texteEcrit(await ouvrir())).toContain('0 copie rendue sur 1');
    detail = { ...detail, copies: [] };
    expect(texteEcrit(await ouvrir())).toContain(TX.aucunEtudiant);
  });

  test('ouvrir une copie passe par l’aperçu de l’application, jamais par le navigateur', async () => {
    detail = { ...detail, copies: [ALICE, BRUNO] };
    const rendu = await ouvrir();
    await appuyer(rendu, 'Télécharger (1,0 Mo)');
    expect(routeur.push).toHaveBeenCalledWith({
      pathname: '/apercu',
      params: { source: 'devoir-copie-etudiant', id: '77', etudiant: '11', titre: 'copie.pdf', nom: 'copie.pdf', mime: 'application/pdf', taille: '1048576' },
    });
    expect(Linking.openURL).not.toHaveBeenCalled();
    expect(client.planner).not.toHaveBeenCalledWith('/devoirs/77/copies/11');
  });
});

describe('noter une copie', () => {
  test('l’effet est écrit avant le bouton ; une note hors bornes est refusée sans appel', async () => {
    const rendu = await ouvrir();
    await noter(rendu, 'Alice Martin', '20,5');
    const texte = texteEcrit(rendu);
    expect(texte.indexOf(TX.effetNote)).toBeGreaterThan(-1);
    expect(texte.indexOf(TX.effetNote)).toBeLessThan(texte.indexOf(TX.publierNote));
    await appuyer(rendu, TX.publierNote);
    expect(texteEcrit(rendu)).toContain(TX.noteBornes);
    expect(notes()).toHaveLength(0);
  });

  test('publie 14,5 avec le commentaire, montre le reçu et relit la fiche', async () => {
    const rendu = await ouvrir();
    await noter(rendu, 'Alice Martin', '14,5', ' Bon schéma. ');
    await appuyer(rendu, TX.publierNote);
    expect(notes()[0]).toEqual(['/devoirs/77/copies/11/note', { method: 'PUT', body: { note: 14.5, commentaire: 'Bon schéma.' } }]);
    expect(texteEcrit(rendu)).toContain(TX.notePubliee);
    expect(client.planner.mock.calls.filter(([c]) => c === '/devoirs/77/fichier')).toHaveLength(2);
  });

  test('un étudiant sans fichier se note aussi (rendu papier)', async () => {
    const rendu = await ouvrir();
    await noter(rendu, 'Bruno Durand', '12');
    await appuyer(rendu, TX.publierNote);
    expect(notes()[0][0]).toBe('/devoirs/77/copies/12/note');
    expect(notes()[0][1].body).toEqual({ note: 12, commentaire: null });
  });

  test('une note déjà donnée est reprise dans la saisie', async () => {
    const rendu = await ouvrir();
    await appuyer(rendu, TX.noterCopieDe.replace('{{nom}}', 'Chloé Petit'));
    expect(champ(rendu, TX.note).props.value).toBe('15,5');
    expect(champ(rendu, TX.commentaire).props.value).toBe('Bien');
  });

  test('refus du serveur et réponse perdue : la saisie reste', async () => {
    note = () => Promise.reject(ErreurApi(403, 'Ce devoir n’est pas dans vos classes'));
    const rendu = await ouvrir();
    await noter(rendu, 'Alice Martin', '14');
    await appuyer(rendu, TX.publierNote);
    expect(champ(rendu, TX.note).props.value).toBe('14');
    expect(texteEcrit(rendu)).not.toContain(TX.notePubliee);
    note = () => Promise.reject(ErreurApi(0, 'Réseau indisponible'));
    await appuyer(rendu, TX.publierNote);
    expect(texteEcrit(rendu)).toContain(TX.noteNonConfirmee);
    expect(champ(rendu, TX.note).props.value).toBe('14');
  });
});
