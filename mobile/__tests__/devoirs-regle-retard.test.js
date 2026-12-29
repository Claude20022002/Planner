// Rôle : règle de retard d'un devoir côté enseignant (COU-02, lot 2) : choisir la règle en donnant le devoir, donner plus de temps à la classe sans jamais en retirer, accorder un délai à un seul étudiant.
import { AccessibilityInfo } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), ErreurApi: Error, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('../src/enseignant/devoirs/LireCopie', () => ({ __esModule: true, default: () => null }));
const { act, monter } = doublerEcrans(jest, { parametres });

const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const UneCopie = require('../src/app/classe-enseignant/devoir/copie/[etudiant]').default;
const { fr } = require('../src/enseignant/devoirs/textes');
const { enSaisie, lireEcheance, lirePlusDeTemps, reglesPossibles } = require('../src/enseignant/devoirs/regle');
const { dansJours, instantEcole } = require('../../shared/dates.js');

const TX = fr.devoirsEnseignant;
const a = (jours, heure = '23:59') => instantEcole(dansJours(jours), heure).toISOString();
const le = (jours, heure = '23:59') => ({ jour: dansJours(jours), heure });
const DEVOIR = { id: 77, titre: 'TP réseaux', id_cours: 3, id_groupe: 10, date_limite: a(3), ouvert: true, regle_retard: 'fermer', date_fermeture: a(3) };
const BRUNO = { id_user: 12, nom: 'Durand', prenom: 'Bruno', fichier: null, rendu: null, delai: null };
const remis = (plus) => ({ note: null, commentaire: null, en_retard: false, mode_rendu: 'fichier', rendu_le: a(-1), ...plus });
const ALICE = { ...BRUNO, id_user: 11, nom: 'Martin', prenom: 'Alice', fichier: { nom: 'a.pdf', type_mime: 'application/pdf', taille: 10 }, rendu: remis() };

let detail;
let reponse;
const envois = () => mockPlanner.mock.calls.filter(([, o]) => o?.method).map(([chemin, o]) => [chemin, o.body]);
const appuyer = async (rendu, libelle) => {
  await act(async () => { await bouton(rendu, libelle).props.onPress(); });
  await act(async () => {});
};
const choisir = async (rendu, libelle, valeur) => {
  const champ = rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && n.props.libelle === libelle)[0];
  await act(async () => champ.props.onChoisir(valeur));
};
const ouvrirFiche = () => { Object.assign(parametres, { id: '77' }); return monter(FicheDevoir); };
const ouvrirCopie = (id) => { Object.assign(parametres, { devoir: '77', etudiant: String(id) }); return monter(UneCopie); };

beforeEach(() => {
  detail = { devoir: DEVOIR, enonce: null, copies: [BRUNO, ALICE] };
  reponse = () => Promise.resolve({ devoir: DEVOIR });
  mockPlanner.mockReset().mockImplementation((chemin, options = {}) => {
    if (options.method) return reponse();
    if (chemin === '/devoirs/77/fichier') return Promise.resolve(detail);
    if (chemin === '/devoirs/fichiers') return Promise.resolve({ data: [] });
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections: [] });
    return Promise.resolve(chemin.endsWith('/eleves') ? { etudiants: [] } : []);
  });
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('lecture de la saisie', () => {
  test('la seconde date suit la date limite, et ne sert qu’à « jusqu’à une date »', () => {
    expect(lireEcheance({ limite: le(3), regle: 'delai', fermeture: le(2) })).toEqual({ erreurs: { fermeture: 'fermetureAvant' } });
    expect(lireEcheance({ limite: le(3), regle: 'delai', fermeture: { jour: '', heure: '23:59' } })).toEqual({ erreurs: { fermeture: 'dateRequise' } });
    expect(lireEcheance({ limite: le(3), regle: 'delai', fermeture: le(5) }).fermeture.toISOString()).toBe(a(5));
    expect(lireEcheance({ limite: le(3), regle: 'fermer', fermeture: le(1) }).fermeture).toBeNull();
  });

  test('une date du serveur revient à la même heure, même posée hors des demi-heures', () => {
    expect(enSaisie(a(3, '14:20'))).toEqual(le(3, '14:20'));
    expect(lireEcheance({ limite: le(3, '14:20'), regle: 'accepter' }).instant.toISOString()).toBe(a(3, '14:20'));
  });

  test('les règles ne se resserrent jamais', () => {
    expect(reglesPossibles('accepter')).toEqual(['accepter']);
    expect(reglesPossibles('delai')).toEqual(['accepter', 'delai']);
    expect(reglesPossibles('fermer')).toEqual(['accepter', 'delai', 'fermer']);
  });

  test('plus de temps : seulement ce qui change ; rien, ou plus tôt, est refusé', () => {
    const lire = (saisie, devoir = DEVOIR) => lirePlusDeTemps(devoir, { limite: le(3), regle: devoir.regle_retard, fermeture: le(3), ...saisie });
    expect(lire({})).toEqual({ erreurs: { date: 'plusTard' } });
    expect(lire({ limite: le(2) })).toEqual({ erreurs: { date: 'plusTard' } });
    expect(lire({ limite: le(4) })).toEqual({ change: { date_limite: a(4) } });
    expect(lire({ regle: 'delai', fermeture: le(6) })).toEqual({ change: { regle_retard: 'delai', date_fermeture: a(6) } });
    const jusqua = { ...DEVOIR, regle_retard: 'delai', date_fermeture: a(6) };
    expect(lire({ fermeture: le(5) }, jusqua)).toEqual({ erreurs: { fermeture: 'plusTard' } });
    expect(lire({ limite: le(4), fermeture: le(6) }, jusqua)).toEqual({ change: { date_limite: a(4) } });
    expect(lire({ limite: le(7), fermeture: le(6) }, jusqua)).toEqual({ erreurs: { fermeture: 'fermetureAvant' } });
  });

  test('date limite passée : la règle peut encore s’assouplir sans la changer', () => {
    const passe = { ...DEVOIR, date_limite: a(-2), date_fermeture: a(-2) };
    expect(lirePlusDeTemps(passe, { limite: le(-2), regle: 'accepter', fermeture: le(-2) })).toEqual({ change: { regle_retard: 'accepter' } });
  });
});

test('donner un devoir : la règle choisie et son effet, la seconde date demandée puis envoyée', async () => {
  Object.assign(parametres, { classe: '3-10' });
  const rendu = await monter(DonnerDevoir);
  await appuyer(rendu, TX.plusOptions);
  expect(texteEcrit(rendu)).toContain(TX.regles.accepterAide);
  expect(texteEcrit(rendu)).not.toContain(TX.finDepots);
  const titre = rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.titre)[0];
  await act(async () => titre.props.onChangeText('TP'));
  await choisir(rendu, TX.dateLimite, dansJours(3));
  await choisir(rendu, TX.apresLimite, 'delai');
  expect(texteEcrit(rendu)).toContain(TX.regles.delaiAide);
  // Refermées, les options se rouvrent sur l'erreur
  await appuyer(rendu, TX.plusOptions);
  expect(texteEcrit(rendu)).toContain(TX.resume.delai);
  expect(texteEcrit(rendu)).not.toContain(TX.finDepots);
  await appuyer(rendu, TX.publier);
  expect(envois()).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(TX.dateRequise);
  await choisir(rendu, TX.finDepots, dansJours(5));
  await appuyer(rendu, TX.publier);
  expect(envois()[0][1]).toMatchObject({ date_limite: a(3), regle_retard: 'delai', date_fermeture: a(5) });
});

describe('fiche du devoir', () => {
  test('la règle se lit ; plus de temps pour la classe s’enregistre et relit la fiche', async () => {
    const rendu = await ouvrirFiche();
    expect(texteEcrit(rendu)).toContain(TX.regles.fermerDit);
    await appuyer(rendu, TX.donnerTemps);
    expect(texteEcrit(rendu)).toContain(TX.effetTemps);
    await choisir(rendu, TX.dateLimite, dansJours(6));
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toEqual([['/devoirs/77/echeance', { date_limite: a(6) }]]);
    expect(texteEcrit(rendu)).toContain(TX.tempsDonne);
    expect(mockPlanner.mock.calls.filter(([c]) => c === '/devoirs/77/fichier')).toHaveLength(2);
  });

  test('un refus « moins de temps » du serveur est expliqué et la saisie reste', async () => {
    reponse = () => Promise.reject(Object.assign(new Error('x'), { statut: 400, code: 'DELAI_REDUIT' }));
    const rendu = await ouvrirFiche();
    await appuyer(rendu, TX.donnerTemps);
    await choisir(rendu, TX.dateLimite, dansJours(6));
    await appuyer(rendu, TX.enregistrerDate);
    expect(texteEcrit(rendu)).toContain(TX.plusTard);
    expect(bouton(rendu, TX.enregistrerDate)).toBeTruthy();
  });

  test('un délai pour un seul étudiant : proposé à qui n’a pas rendu, jamais à qui a rendu à temps', async () => {
    expect(bouton(await ouvrirCopie(11), TX.delaiPour.replace('{{nom}}', 'Alice Martin'))).toBeFalsy();
    const rendu = await ouvrirCopie(12);
    await appuyer(rendu, TX.delaiPour.replace('{{nom}}', 'Bruno Durand'));
    await choisir(rendu, TX.nouvelleDate, dansJours(2));
    await appuyer(rendu, TX.accorder);
    expect(texteEcrit(rendu)).toContain(TX.plusTard);
    await choisir(rendu, TX.nouvelleDate, dansJours(8));
    await appuyer(rendu, TX.accorder);
    expect(envois()).toEqual([['/devoirs/77/delais/12', { jusqu_au: a(8) }]]);
    expect(texteEcrit(rendu)).toContain('Délai accordé à Bruno Durand.');
  });

  test('un délai accordé se lit, et le retard se compte depuis cette date', async () => {
    const devoir = { ...DEVOIR, date_limite: a(-9) };
    detail = { ...detail, devoir, copies: [{ ...ALICE, delai: a(-3), rendu: remis({ en_retard: true, rendu_le: a(-1) }) }] };
    const texte = texteEcrit(await ouvrirFiche());
    expect(texte).toContain('Délai accordé jusqu’au');
    expect(texte).toContain('en retard de 2 jours');
  });
});
