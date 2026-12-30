// Rôle : valider un travail sans note (COU-18) : le bouton suit le champ, une note publiée ne se retire pas, les copies restantes d'un coup après confirmation, et ce que lit l'étudiant.
import { AccessibilityInfo, Alert } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      Object.assign(this, { statut, code });
    }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn(async () => false) };
});
jest.doMock('../src/enseignant/devoirs/LireCopie', () => ({ __esModule: true, default: () => 'la-copie' }));
const mockCopie = { choisirCopie: jest.fn(), envoyerCopie: jest.fn() };
jest.doMock('../src/devoir/copie', () => mockCopie);
const { act, monter } = doublerEcrans(jest, { parametres });

const client = require('../src/api/client');
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const UneCopie = require('../src/app/classe-enseignant/devoir/copie/[etudiant]').default;
const DevoirEtudiant = require('../src/app/devoir/[id]').default;
const { aTraiter, delaiUtile, detailCopie, direCopie } = require('../src/enseignant/devoirs/etats');
const { alleger, direDevoir } = require('../src/cours/devoirsCours');
const { textesCours } = require('../src/cours/textes');
const { fr, en } = require('../src/enseignant/devoirs/textes');
const remise = require('../src/devoir/textes');

const TX = fr.devoirsEnseignant;
const DEVOIR = { id: 77, titre: 'TP réseaux', id_cours: 3, id_groupe: 10, date_limite: '2099-01-15T22:59:00.000Z', ouvert: true };
const PDF = { nom: 'copie.pdf', type_mime: 'application/pdf', taille: 1048576 };
const rendu = (plus) => ({ note: null, commentaire: null, traite: false, en_retard: false, mode_rendu: 'fichier', rendu_le: '2027-01-10T10:00:00Z', ...plus });
const eleve = (id_user, prenom, plus) => ({ id_user, nom: 'Martin', prenom, fichier: PDF, rendu: rendu(plus) });
const ALICE = eleve(11, 'Alice');
const BRUNO = eleve(12, 'Bruno');
const CHLOE = eleve(13, 'Chloé', { note: 15.5, commentaire: 'Bien', traite: true });
const DINA = eleve(14, 'Dina', { traite: true, commentaire: 'Vu en TD' });
const EMMA = { id_user: 15, nom: 'Martin', prenom: 'Emma', fichier: null, rendu: null };

let detail;
let repondre;
const envois = () => client.planner.mock.calls.filter(([, o]) => ['PUT', 'POST'].includes(o?.method));
const champ = (r, libelle) => r.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const ecrire = (r, libelle, valeur) => act(async () => champ(r, libelle).props.onChangeText(valeur));
const appuyer = async (r, libelle) => {
  await act(async () => bouton(r, libelle).props.onPress());
  await act(async () => {});
};
const ouvrirDevoir = () => { Object.assign(parametres, { id: '77', type: 'fichier' }); return monter(FicheDevoir); };
const ouvrirCopie = (id) => { Object.assign(parametres, { devoir: '77', etudiant: String(id) }); return monter(UneCopie); };

beforeEach(() => {
  detail = { devoir: DEVOIR, enonce: null, copies: [ALICE, BRUNO, CHLOE, DINA, EMMA] };
  repondre = (chemin, corps) => (chemin.endsWith('/valider') ? { valides: corps.etudiants.length } : { ...corps, mode_rendu: 'fichier', traite: true });
  client.planner.mockReset().mockImplementation(async (chemin, options = {}) => (chemin === '/devoirs/77/fichier' ? detail : repondre(chemin, options.body)));
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('une copie validée n’est plus à traiter, ne reçoit plus de délai et se dit « sans note », jamais zéro', () => {
  const t = (cle, v) => (cle.endsWith('noteSur20') ? `${v.note} / 20` : cle.split('.').pop());
  expect([ALICE, CHLOE, DINA, EMMA].map(aTraiter)).toEqual([true, false, false, false]);
  const tardive = eleve(16, 'Farid', { en_retard: true });
  expect(delaiUtile(tardive)).toBe(true);
  expect(delaiUtile({ ...tardive, rendu: { ...tardive.rendu, traite: true } })).toBe(false);
  expect(detailCopie(DINA, DEVOIR.date_limite, t, 'fr')).toMatch(/, sansNote$/);
  expect(direCopie(DINA, DEVOIR.date_limite, t, 'fr')).toMatch(/, sansNote$/);
  expect(detailCopie(ALICE, DEVOIR.date_limite, t, 'fr')).not.toContain('sansNote');
  // Serveur d'avant COU-18 : pas de champ `traite`, la note suffit
  expect(aTraiter({ fichier: PDF, rendu: { note: 0 } })).toBe(false);
  expect(aTraiter({ fichier: PDF, rendu: { note: null } })).toBe(true);
});

describe('une copie', () => {
  test('le bouton suit le champ ; vide, la copie est validée sans note, avec son commentaire, puis « Copie suivante »', async () => {
    const r = await ouvrirCopie(11);
    expect(bouton(r, TX.publierNote)).toBeFalsy();
    expect(texteEcrit(r)).toContain(TX.effetSansNote);
    await ecrire(r, TX.noteFacultative, '12');
    expect(bouton(r, TX.validerSansNote)).toBeFalsy();
    expect(texteEcrit(r)).toContain(TX.effetNote);
    await ecrire(r, TX.noteFacultative, ' ');
    await ecrire(r, TX.commentaire, ' Bon plan. ');
    await appuyer(r, TX.validerSansNote);
    expect(envois()).toEqual([['/devoirs/77/copies/11/note', { method: 'PUT', body: { note: null, commentaire: 'Bon plan.' } }]]);
    for (const dit of [TX.copieValidee, TX.valideeSansNote, 'Bon plan.']) expect(texteEcrit(r)).toContain(dit);
    expect(texteEcrit(r)).not.toContain('/ 20');
    expect(bouton(r, TX.ajouterNote)).toBeTruthy();
    await appuyer(r, TX.copieSuivante);
    expect(texteEcrit(r)).toContain('Bruno Martin');
  });

  test('une note s’ajoute après la validation', async () => {
    const r = await ouvrirCopie(11);
    await appuyer(r, TX.validerSansNote);
    await appuyer(r, TX.ajouterNote);
    await ecrire(r, TX.noteFacultative, '13');
    await appuyer(r, TX.publierNote);
    expect(envois()[1][1].body).toEqual({ note: 13, commentaire: null });
    expect(texteEcrit(r)).toContain('13 / 20');
  });

  test('une note mal écrite reste une erreur ; une note publiée ne se vide pas', async () => {
    const mal = await ouvrirCopie(11);
    await ecrire(mal, TX.noteFacultative, 'douze');
    await appuyer(mal, TX.publierNote);
    expect(texteEcrit(mal)).toContain(TX.noteBornes);
    const notee = await ouvrirCopie(13);
    await ecrire(notee, TX.note, '');
    expect(bouton(notee, TX.validerSansNote)).toBeFalsy();
    await appuyer(notee, TX.publierNote);
    expect(texteEcrit(notee)).toContain(TX.noteARemplacer);
    expect(envois()).toEqual([]);
  });

  test('note publiée entre-temps par un collègue, puis réponse perdue : la phrase juste, le commentaire reste', async () => {
    repondre = () => { throw new client.ErreurApi(409, 'La note est déjà publiée', 'NOTE_DEJA_PUBLIEE'); };
    const r = await ouvrirCopie(11);
    await ecrire(r, TX.commentaire, 'Bien');
    await appuyer(r, TX.validerSansNote);
    expect(texteEcrit(r)).toContain(TX.noteDejaPubliee);
    repondre = () => { throw new client.ErreurApi(0, 'Réseau indisponible', 'RESEAU'); };
    await appuyer(r, TX.validerSansNote);
    expect(texteEcrit(r)).toContain(TX.validationNonConfirmee);
    expect(champ(r, TX.commentaire).props.value).toBe('Bien');
  });
});

describe('les copies restantes', () => {
  const TOUTES = 'Valider les 2 copies restantes sans note';

  test('la confirmation dit combien et l’effet ; seules les copies à traiter partent, puis la liste se relit', async () => {
    const r = await ouvrirDevoir();
    expect(texteEcrit(r)).toMatch(/Dina Martin Rendu [^/]+, sans note/);
    await appuyer(r, TOUTES);
    const [titre, message, actions] = Alert.alert.mock.lastCall;
    expect(titre).toBe('Valider 2 copies sans note ?');
    expect(message).toContain('ne pourront plus remplacer leur copie');
    expect(envois()).toEqual([]);
    detail = { ...detail, copies: [ALICE, BRUNO].map((c) => ({ ...c, rendu: { ...c.rendu, traite: true } })) };
    await act(async () => actions.find((a) => a.text === TX.validerSansNote).onPress());
    await act(async () => {});
    expect(envois()).toEqual([['/devoirs/77/copies/valider', { method: 'POST', body: { etudiants: [11, 12] } }]]);
    expect(texteEcrit(r)).toContain('2 copies validées sans note.');
    expect(bouton(r, TOUTES)).toBeFalsy();
  });

  test('une seule copie restante : pas de bouton de groupe ; un échec est dit et le bouton reste', async () => {
    const r = await ouvrirDevoir();
    repondre = () => { throw new client.ErreurApi(500, 'Panne'); };
    await appuyer(r, TOUTES);
    await act(async () => Alert.alert.mock.lastCall[2][1].onPress());
    expect(texteEcrit(r)).toContain(TX.validationNonConfirmee);
    expect(bouton(r, TOUTES)).toBeTruthy();
    detail = { ...detail, copies: [ALICE, CHLOE, DINA, EMMA] };
    expect(texteEcrit(await ouvrirDevoir())).not.toMatch(/restantes? sans note/);
  });
});

describe('l’étudiant', () => {
  const fiche = (plus) => ({ devoir: { ...DEVOIR, depot_ouvert: true }, enonce: null, copie: PDF, rendu: rendu(plus) });
  const ouvrir = () => { Object.assign(parametres, { id: '77', type: 'fichier' }); return monter(DevoirEtudiant); };

  test('lit « Validé, sans note » et le commentaire ; plus rien à déposer', async () => {
    detail = fiche({ traite: true, commentaire: 'Bon plan.' });
    const r = await ouvrir();
    expect(texteEcrit(r)).toContain('Validé, sans note');
    expect(texteEcrit(r)).toContain('Bon plan.');
    expect(texteEcrit(r)).not.toContain('/20');
    expect(bouton(r, 'Remplacer ma copie')).toBeFalsy();
  });

  test('copie validée pendant l’envoi : l’écran se relit et le bouton disparaît', async () => {
    detail = fiche();
    const r = await ouvrir();
    mockCopie.choisirCopie.mockResolvedValue({ ok: true, uri: 'file:///fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' });
    mockCopie.envoyerCopie.mockImplementation(async () => {
      detail = fiche({ traite: true });
      return { ok: false, raison: 'echec' };
    });
    await appuyer(r, 'Remplacer ma copie');
    await appuyer(r, 'Choisir un fichier');
    expect(texteEcrit(r)).toContain('Validé, sans note');
    expect(texteEcrit(r)).not.toContain('Renvoyer');
  });

  test('dans la liste : « Rendu, validé sans note » ; une copie d’avant, sans le champ, garde sa phrase', () => {
    const ligne = (plus) => direDevoir(alleger({ id: 1, titre: 'TP', date_limite: '2020-01-01T10:00:00Z', rendu: true, ...plus }), textesCours('fr').aRendre, 'fr');
    expect(ligne({ traite: true })).toEqual({ ton: 'fait', texte: 'Rendu, validé sans note' });
    expect(ligne({ traite: true, note: 0 }).texte).toBe('Rendu, note : 0/20');
    expect(ligne({}).texte).toBe('Rendu');
  });
});

test('chaque texte français a son anglais', () => {
  expect(Object.keys(en.devoirsEnseignant).sort()).toEqual(Object.keys(TX).sort());
  expect(Object.keys(remise.en.remise).sort()).toEqual(Object.keys(remise.fr.remise).sort());
  expect(Object.keys(textesCours('en').aRendre)).toEqual(Object.keys(textesCours('fr').aRendre));
});
