// Rôle : points à vérifier avant de rendre une copie (COU-17), interrupteur allumé pour le test : l'étudiant coche avant d'envoyer, l'enseignant écrit, reprend, corrige et retire ; serveur fermé, refus et réponse perdue sans perte de saisie ; sans point, rien ne change.
import { AccessibilityInfo } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7' };
const routeur = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true, POINTS_A_VERIFIER_ACTIFS: true }));
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      Object.assign(this, { statut, code });
    }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn(async () => false) };
});
const mockCopie = { choisirCopie: jest.fn(), envoyerCopie: jest.fn() };
jest.doMock('../src/devoir/copie', () => mockCopie);
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const EcranEtudiant = require('../src/app/devoir/[id]').default;
const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const { fr } = require('../src/enseignant/devoirs/textes');
const { pointsLus, pointsSaisis } = require('../../shared/devoirs/pointsAVerifier.js');
const { dansJours, instantEcole } = require('../../shared/dates.js');

const TX = fr.devoirsEnseignant;
const JOUR = dansJours(3);
const NOM = 'Mon nom est sur la première page';
const SOURCES = 'Mes sources sont citées';
const DEVOIR = { id: 7, titre: 'Rapport fictif', type: 'fichier', id_cours: 3, id_groupe: 10, date_limite: instantEcole(JOUR, '23:59').toISOString(), ouvert: true, regle_retard: 'accepter', points_a_verifier: [NOM, SOURCES] };
const FICHIER = { ok: true, uri: 'file:///cache/fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' };
const erreurApi = (statut, code) => new client.ErreurApi(statut, 'Refus fictif', code);

let detail;
let derniers;
let creation;
let changement;
const appels = (chemin, methode) => client.planner.mock.calls.filter(([c, o]) => c === chemin && o?.method === methode);
const appuyer = async (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  await act(async () => trouves[trouves.length - 1].props.onPress());
  await act(async () => {});
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const ecrire = (rendu, libelle, texte) => act(async () => champ(rendu, libelle).props.onChangeText(texte));
const pointsEcrits = (rendu) => [1, 2, 3, 4, 5].map((n) => champ(rendu, `Point ${n}`)?.props.value).filter((v) => v !== undefined);
const bloque = (rendu, libelle) => parEtiquette(rendu, libelle)[0].props.accessibilityState.disabled;
const cases = (rendu) => parRole(rendu, 'checkbox').map((n) => n.props.accessibilityState.checked);

beforeEach(() => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  detail = { devoir: DEVOIR, enonce: null, copie: null, rendu: null, copies: [] };
  derniers = () => Promise.resolve({ points_a_verifier: null });
  creation = () => Promise.resolve({ devoir: DEVOIR });
  changement = () => Promise.resolve({ devoir: DEVOIR });
  client.planner.mockReset().mockImplementation((chemin, options = {}) => {
    if (chemin === '/devoirs/7/fichier') return Promise.resolve(detail);
    if (chemin === '/devoirs/fichiers') return Promise.resolve({ data: [] });
    if (chemin.startsWith('/devoirs/points-a-verifier')) return derniers();
    if (chemin === '/devoirs' && options.method === 'POST') return creation();
    if (chemin === '/devoirs/7/points-a-verifier') return changement();
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections: [] });
    if (chemin.endsWith('/eleves')) return Promise.resolve({ etudiants: [] });
    return Promise.resolve([]);
  });
  mockCopie.choisirCopie.mockReset().mockResolvedValue(FICHIER);
  mockCopie.envoyerCopie.mockReset().mockResolvedValue({ ok: true });
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('textes', () => {
  test('la saisie part sur une ligne, sans ligne vide, sans contrôle ni moitié d’émoji', () => {
    expect(pointsSaisis([`  ${NOM}\n`, '   ', 'a\tb\u0007c', 'fin \ud83d'])).toEqual([NOM, 'a bc', 'fin']);
    expect(pointsSaisis(['Relu 👍', 'راجعت النص'])).toEqual(['Relu 👍', 'راجعت النص']);
  });
  test('une réponse sans points, ou mal formée, donne une liste vide', () => {
    expect([pointsLus(null), pointsLus(undefined), pointsLus('texte'), pointsLus([3, '', ' '])]).toEqual([[], [], [], []]);
    expect(pointsLus([NOM])).toEqual([NOM]);
  });
});

describe('étudiant', () => {
  const ouvrir = () => {
    Object.assign(parametres, { id: '7', type: 'fichier' });
    return monter(EcranEtudiant);
  };

  test('le bouton dit ce qui reste ; tout coché, la copie part ; rien n’est enregistré', async () => {
    const rendu = await ouvrir();
    expect(cases(rendu)).toEqual([false, false]);
    expect(texteEcrit(rendu)).toContain('Planner ne les vérifie pas');
    expect(bloque(rendu, 'Rendre ma copie')).toBe(true);
    expect(texteEcrit(rendu)).toContain('Il reste 2 points à cocher');
    await appuyer(rendu, NOM);
    expect(cases(rendu)).toEqual([true, false]);
    expect(texteEcrit(rendu)).toContain('Il reste 1 point à cocher');
    await appuyer(rendu, SOURCES);
    expect(texteEcrit(rendu)).not.toContain('Il reste');
    expect(bloque(rendu, 'Rendre ma copie')).toBe(false);
    await appuyer(rendu, 'Rendre ma copie');
    await appuyer(rendu, 'Choisir un fichier');
    expect(mockCopie.envoyerCopie).toHaveBeenCalledTimes(1);
    expect(client.planner.mock.calls.every(([, o]) => !o?.method)).toBe(true);
    // Une autre copie se vérifie à son tour
    expect(cases(rendu)).toEqual([false, false]);
  });

  test('décocher bloque de nouveau', async () => {
    const rendu = await ouvrir();
    await appuyer(rendu, NOM);
    await appuyer(rendu, SOURCES);
    await appuyer(rendu, NOM);
    expect(cases(rendu)).toEqual([false, true]);
    expect(bloque(rendu, 'Rendre ma copie')).toBe(true);
  });

  test('envoi manqué : les cases restent cochées et le même fichier repart', async () => {
    mockCopie.envoyerCopie.mockResolvedValueOnce({ ok: false, raison: 'echec' });
    const rendu = await ouvrir();
    await appuyer(rendu, NOM);
    await appuyer(rendu, SOURCES);
    await appuyer(rendu, 'Rendre ma copie');
    await appuyer(rendu, 'Choisir un fichier');
    expect(cases(rendu)).toEqual([true, true]);
    await appuyer(rendu, 'Renvoyer « fictif.pdf »');
    expect(mockCopie.envoyerCopie).toHaveBeenCalledTimes(2);
  });

  test('un point corrigé par l’enseignant pendant l’envoi redevient à cocher', async () => {
    mockCopie.envoyerCopie.mockImplementationOnce(async () => {
      detail = { ...detail, devoir: { ...DEVOIR, points_a_verifier: [NOM, 'Mes sources sont à la fin'] } };
      return { ok: false, raison: 'arrete' };
    });
    const rendu = await ouvrir();
    await appuyer(rendu, NOM);
    await appuyer(rendu, SOURCES);
    await appuyer(rendu, 'Rendre ma copie');
    await appuyer(rendu, 'Choisir un fichier');
    expect(cases(rendu)).toEqual([true, false]);
    expect(bloque(rendu, 'Renvoyer « fictif.pdf »')).toBe(true);
  });

  test.each([['sans point', { points_a_verifier: null }], ['serveur plus ancien', { points_a_verifier: undefined }]])('%s : l’écran d’avant', async (_nom, plus) => {
    detail = { ...detail, devoir: { ...DEVOIR, ...plus } };
    const rendu = await ouvrir();
    expect(cases(rendu)).toEqual([]);
    expect(texteEcrit(rendu)).not.toContain('À vérifier avant d’envoyer');
    expect(bloque(rendu, 'Rendre ma copie')).toBe(false);
  });

  test('copie déjà notée : plus rien à cocher', async () => {
    detail = { ...detail, rendu: { note: 14, rendu_le: '2026-12-20T10:00:00Z', mode_rendu: 'fichier' } };
    expect(cases(await ouvrir())).toEqual([]);
  });
});

describe('enseignant, nouveau devoir', () => {
  const ouvrir = async () => {
    parametres.classe = '3-10';
    const rendu = await monter(DonnerDevoir);
    await appuyer(rendu, TX.plusOptions);
    return rendu;
  };
  const publier = async (rendu) => {
    await ecrire(rendu, TX.titre, 'Rapport fictif');
    const date = rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && String(n.props.libelle).startsWith(TX.dateLimite))[0];
    await act(async () => date.props.onChoisir(JOUR));
    await appuyer(rendu, TX.publier);
  };
  const corps = () => appels('/devoirs', 'POST')[0][1].body;

  test('facultatif : sans point, le champ ne part pas', async () => {
    const rendu = await ouvrir();
    expect(pointsEcrits(rendu)).toEqual([]);
    await publier(rendu);
    expect(corps()).not.toHaveProperty('points_a_verifier');
  });

  test('cinq points au plus ; une ligne vide ne part pas ; un point se retire', async () => {
    const rendu = await ouvrir();
    for (let i = 0; i < 5; i += 1) await appuyer(rendu, TX.ajouterPoint);
    expect(bouton(rendu, TX.ajouterPoint)).toBeUndefined();
    expect(champ(rendu, 'Point 1').props.maxLength).toBe(120);
    await ecrire(rendu, 'Point 1', 'À retirer');
    await ecrire(rendu, 'Point 2', ` ${NOM} `);
    await ecrire(rendu, 'Point 4', SOURCES);
    await appuyer(rendu, 'Retirer le point 1');
    expect(pointsEcrits(rendu)).toEqual([` ${NOM} `, '', SOURCES, '']);
    await publier(rendu);
    expect(corps().points_a_verifier).toEqual([NOM, SOURCES]);
  });

  test('les points du dernier devoir de la classe sont repris, et l’écran le dit', async () => {
    derniers = () => Promise.resolve({ points_a_verifier: [NOM] });
    const rendu = await ouvrir();
    expect(client.planner).toHaveBeenCalledWith('/devoirs/points-a-verifier?id_cours=3&id_groupe=10');
    expect(pointsEcrits(rendu)).toEqual([NOM]);
    expect(texteEcrit(rendu)).toContain('Repris de votre dernier devoir');
    // Repris tout seuls, ils ne sont pas une saisie à perdre ; corrigés, si
    expect(routeur.retenue).toBeNull();
    // Options refermées : le résumé les annonce encore
    await appuyer(rendu, TX.plusOptions);
    expect(pointsEcrits(rendu)).toEqual([]);
    expect(texteEcrit(rendu)).toContain('Retard accepté, 1 point à vérifier repris du dernier devoir');
    await publier(rendu);
    expect(corps().points_a_verifier).toEqual([NOM]);
  });

  test('une reprise tardive ne remplace pas une saisie commencée ; un échec laisse le formulaire servir', async () => {
    let repondre;
    derniers = () => new Promise((resoudre) => { repondre = resoudre; });
    const rendu = await ouvrir();
    await appuyer(rendu, TX.ajouterPoint);
    await ecrire(rendu, 'Point 1', SOURCES);
    await act(async () => repondre({ points_a_verifier: [NOM] }));
    expect(pointsEcrits(rendu)).toEqual([SOURCES]);
    derniers = () => Promise.reject(erreurApi(500));
    expect(bouton(await ouvrir(), TX.ajouterPoint)).toBeDefined();
  });

  test('points fermés sur le serveur : non proposés ; fermés entre-temps, la saisie reste et l’écran dit quoi faire', async () => {
    derniers = () => Promise.reject(erreurApi(503, 'POINTS_A_VERIFIER_FERMES'));
    expect(bouton(await ouvrir(), TX.ajouterPoint)).toBeUndefined();
    derniers = () => Promise.resolve({ points_a_verifier: [NOM] });
    creation = () => Promise.reject(erreurApi(503, 'POINTS_A_VERIFIER_FERMES'));
    const rendu = await ouvrir();
    await appuyer(rendu, TX.plusOptions); // refermées : le refus les rouvre
    await publier(rendu);
    expect(texteEcrit(rendu)).toContain(TX.pointsRefuses);
    expect(pointsEcrits(rendu)).toEqual([NOM]);
  });
});

describe('enseignant, devoir publié', () => {
  const ouvrir = () => {
    parametres.id = '7';
    return monter(FicheDevoir);
  };
  const corps = () => appels('/devoirs/7/points-a-verifier', 'PUT').at(-1)[1].body;

  test('corriger et retirer, jamais ajouter', async () => {
    const rendu = await ouvrir();
    expect(texteEcrit(rendu)).toContain(NOM);
    await appuyer(rendu, TX.modifierPoints);
    expect(pointsEcrits(rendu)).toEqual([NOM, SOURCES]);
    expect(bouton(rendu, TX.ajouterPoint)).toBeUndefined();
    await appuyer(rendu, 'Retirer le point 1');
    await ecrire(rendu, 'Point 1', 'Mes sources sont à la fin');
    await appuyer(rendu, TX.enregistrerPoints);
    expect(corps()).toEqual({ points_a_verifier: ['Mes sources sont à la fin'] });
    expect(texteEcrit(rendu)).toContain(TX.pointsEnregistres);
    expect(pointsEcrits(rendu)).toEqual([]);
  });

  test('tout retirer envoie null', async () => {
    const rendu = await ouvrir();
    await appuyer(rendu, TX.modifierPoints);
    await appuyer(rendu, 'Retirer le point 2');
    await appuyer(rendu, 'Retirer le point 1');
    await appuyer(rendu, TX.enregistrerPoints);
    expect(corps()).toEqual({ points_a_verifier: null });
  });

  test.each([
    ['réponse perdue', () => erreurApi(500), TX.pointsNonConfirmes],
    ['point retiré ailleurs', () => erreurApi(400, 'POINT_AJOUTE'), TX.pointsChanges],
    ['serveur fermé', () => erreurApi(503, 'POINTS_A_VERIFIER_FERMES'), TX.pointsFermes],
  ])('%s : la saisie reste', async (_nom, erreur, phrase) => {
    changement = () => Promise.reject(erreur());
    const rendu = await ouvrir();
    await appuyer(rendu, TX.modifierPoints);
    await ecrire(rendu, 'Point 1', 'Corrigé');
    await appuyer(rendu, TX.enregistrerPoints);
    expect(texteEcrit(rendu)).toContain(phrase);
    expect(pointsEcrits(rendu)).toEqual(['Corrigé', SOURCES]);
  });

  test('un devoir sans point ne propose rien', async () => {
    detail = { ...detail, devoir: { ...DEVOIR, points_a_verifier: null } };
    const rendu = await ouvrir();
    expect(texteEcrit(rendu)).not.toContain(TX.points);
    expect(bouton(rendu, TX.modifierPoints)).toBeUndefined();
  });
});
