// Rôle : heure limite d'un devoir (retours d'essai du 28 déc., § 4.4) : quatre heures courantes en un appui, une heure libre tapée en chiffres, une heure illisible refusée sous son champ et jamais remplacée, l'heure du site gardée.
import { AccessibilityInfo } from 'react-native';
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), ErreurApi: Error, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { parametres });

const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const ChampDate = require('../src/formulaire/ChampDate').default;
const { fr, en } = require('../src/enseignant/devoirs/textes');
const { heureLisible, heureTapee, verifierEcheance } = require('../src/enseignant/choixDate');
const { heure } = require('../src/quand');
const { dansJours, instantEcole } = require('../../shared/dates.js');

const TX = fr.devoirsEnseignant;
const HUIT = heure('08:00', 'fr');
const DIX_HUIT = heure('18:00', 'fr');
const MINUIT = heure('23:59', 'fr');
const a = (jours, h) => instantEcole(dansJours(jours), h).toISOString();
const devoirA = (h) => ({ id: 77, titre: 'TP réseaux', id_cours: 3, id_groupe: 10, date_limite: a(3, h), ouvert: true, regle_retard: 'accepter', date_fermeture: null });

let devoir;
const envois = () => mockPlanner.mock.calls.filter(([, o]) => o?.method).map(([, o]) => o.body);
const appuyer = async (rendu, libelle) => {
  await act(async () => { await bouton(rendu, libelle).props.onPress(); });
  await act(async () => {});
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const taper = (rendu, libelle, texte) => act(async () => champ(rendu, libelle).props.onChangeText(texte));
const date = (rendu, libelle = TX.dateLimite) => rendu.root.findAll((n) => n.type === ChampDate && n.props.libelle === libelle)[0];
const choisirJour = (rendu, jours, libelle) => act(async () => date(rendu, libelle).props.onChoisir(dansJours(jours)));
const cochees = (rendu) => parRole(rendu, 'radio').filter((n) => n.props.accessibilityState?.checked).map((n) => n.props.accessibilityLabel);

const donner = async (jours = 3) => {
  Object.assign(parametres, { classe: '3-10' });
  const rendu = await monter(DonnerDevoir);
  await taper(rendu, TX.titre, 'TP');
  if (jours) await choisirJour(rendu, jours);
  return rendu;
};
const donnerTemps = async (h) => {
  devoir = devoirA(h);
  Object.assign(parametres, { id: '77' });
  const rendu = await monter(FicheDevoir);
  await appuyer(rendu, TX.donnerTemps);
  return rendu;
};

beforeEach(() => {
  devoir = devoirA('23:59');
  mockPlanner.mockReset().mockImplementation((chemin, options = {}) => {
    if (options.method) return Promise.resolve({ devoir });
    if (chemin === '/devoirs/77/fichier') return Promise.resolve({ devoir, enonce: null, copies: [] });
    if (chemin === '/devoirs/fichiers') return Promise.resolve({ data: [] });
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections: [] });
    return Promise.resolve(chemin.endsWith('/eleves') ? { etudiants: [] } : []);
  });
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('règle de l’heure', () => {
  test('quatre chiffres deviennent une heure, et s’effacent un par un', () => {
    expect(['1', '14', '142', '1420', '14:20', '14:2', '14:', '14209'].map(heureTapee)).toEqual(['1', '14', '14:2', '14:20', '14:20', '14:2', '14', '14:20']);
    expect(['00:00', '08:00', '23:59'].every(heureLisible)).toBe(true);
    expect(['25:00', '24:00', '12:60', '14', '', undefined].some(heureLisible)).toBe(false);
  });

  test('une heure illisible est refusée, jamais remplacée ; le jour est contrôlé d’abord', () => {
    expect(verifierEcheance({ jour: dansJours(3), heure: '25:00' })).toEqual({ erreur: 'heureInvalide' });
    expect(verifierEcheance({ jour: dansJours(3), heure: '' })).toEqual({ erreur: 'heureInvalide' });
    expect(verifierEcheance({ jour: '', heure: '25:00' })).toEqual({ erreur: 'dateRequise' });
  });
});

describe('donner un devoir', () => {
  test('cinq choix visibles, 23 h 59 coché ; 18 h en un appui', async () => {
    const rendu = await donner();
    // Les natures du travail (COU-19) sont au-dessus : on lit les cinq choix à partir du premier horaire
    const choix = parRole(rendu, 'radio').map((n) => n.props.accessibilityLabel);
    const heures = choix.slice(choix.indexOf(MINUIT), choix.indexOf(MINUIT) + 5);
    expect(heures).toEqual([MINUIT, HUIT, heure('12:00', 'fr'), DIX_HUIT, TX.autreHeure]);
    expect(cochees(rendu)).toContain(MINUIT);
    expect(champ(rendu, TX.autreHeure)).toBeUndefined();
    await appuyer(rendu, DIX_HUIT);
    expect(cochees(rendu)).toContain(DIX_HUIT);
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_limite).toBe(a(3, '18:00'));
  });

  test('« 1420 » part à 14:20, à l’heure de l’école', async () => {
    const rendu = await donner();
    await appuyer(rendu, TX.autreHeure);
    expect(champ(rendu, TX.autreHeure).props).toMatchObject({ value: '', keyboardType: 'number-pad' });
    await taper(rendu, TX.autreHeure, '1420');
    expect(champ(rendu, TX.autreHeure).props.value).toBe('14:20');
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_limite).toBe(a(3, '14:20'));
  });

  test.each(['2500', '14', ''])('« %s » : la phrase est sous l’heure, pas sous la date, et rien ne part', async (saisie) => {
    const rendu = await donner();
    await appuyer(rendu, TX.autreHeure);
    await taper(rendu, TX.autreHeure, saisie);
    await appuyer(rendu, TX.publier);
    expect(envois()).toHaveLength(0);
    expect(champ(rendu, TX.autreHeure).props.accessibilityHint).toBe(TX.heureInvalide);
    expect(date(rendu).props.erreur).toBeFalsy();
    expect(texteEcrit(rendu).split(TX.heureInvalide)).toHaveLength(2);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(TX.heureInvalide);
  });

  test('date absente et heure « 2500 » : la phrase de la date, sous la date', async () => {
    const rendu = await donner(0);
    await appuyer(rendu, TX.autreHeure);
    await taper(rendu, TX.autreHeure, '2500');
    await appuyer(rendu, TX.publier);
    expect(date(rendu).props.erreur).toBe(TX.dateRequise);
    expect(champ(rendu, TX.autreHeure).props.accessibilityHint).toBeFalsy();
    expect(texteEcrit(rendu)).not.toContain(TX.heureInvalide);
  });

  test('taper une heure courante garde le champ ; choisir une pastille le referme', async () => {
    const rendu = await donner();
    await appuyer(rendu, TX.autreHeure);
    await taper(rendu, TX.autreHeure, '1800');
    expect(champ(rendu, TX.autreHeure).props.value).toBe('18:00');
    await appuyer(rendu, TX.autreHeure);
    expect(champ(rendu, TX.autreHeure).props.value).toBe('18:00');
    await appuyer(rendu, HUIT);
    expect(champ(rendu, TX.autreHeure)).toBeUndefined();
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_limite).toBe(a(3, '08:00'));
  });
});

describe('donner plus de temps', () => {
  test('l’heure posée depuis le site s’ouvre dans « Autre heure » et reste, si seul le jour change', async () => {
    const rendu = await donnerTemps('14:20');
    expect(cochees(rendu)).toContain(TX.autreHeure);
    expect(champ(rendu, TX.autreHeure).props).toMatchObject({ value: '14:20', autoFocus: false });
    await appuyer(rendu, TX.enregistrerDate);
    expect(texteEcrit(rendu)).toContain(TX.plusTard);
    await choisirJour(rendu, 6);
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toEqual([{ date_limite: a(6, '14:20') }]);
  });

  test('le même jour, une heure plus tôt est refusée, une heure plus tard est acceptée', async () => {
    const rendu = await donnerTemps('12:00');
    await appuyer(rendu, HUIT);
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toHaveLength(0);
    expect(date(rendu).props.erreur).toBe(TX.plusTard);
    await appuyer(rendu, DIX_HUIT);
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toEqual([{ date_limite: a(3, '18:00') }]);
  });
});

test('les deux langues ont les mêmes textes', () => {
  expect(Object.keys(en.devoirsEnseignant)).toEqual(Object.keys(fr.devoirsEnseignant));
});
