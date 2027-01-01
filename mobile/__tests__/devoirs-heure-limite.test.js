// Rôle : vérifier l’heure du devoir, les raccourcis, la fermeture des dépôts et les délais.
import { AccessibilityInfo, ScrollView } from 'react-native';
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), ErreurApi: Error, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { parametres });

const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const ChampDate = require('../src/formulaire/ChampDate').default;
const ChoixEcheance = require('../src/enseignant/devoirs/ChoixEcheance').default;
const Roue = require('../src/formulaire/Roue').default;
const { fr, en } = require('../src/enseignant/devoirs/textes');
const { heureLisible, verifierEcheance } = require('../src/enseignant/choixDate');
const { heure } = require('../src/quand');
const { configurerHorloge, dansJours, instantEcole, oublierHorloge } = require('../../shared/dates.js');

const TX = fr.devoirsEnseignant;
const HUIT = heure('08:00', 'fr');
const DIX_HUIT = heure('18:00', 'fr');
const MINUIT = heure('23:59', 'fr');
const ligne = (h, titre = 'Heure limite') => `${titre}, ${h ? heure(h, 'fr') : 'Choisir une heure'}`;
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
const roue = (rendu, libelle) => parRole(rendu, 'adjustable').find((n) => n.props.accessibilityLabel === libelle);
const cran = (rendu, libelle, actionName) => act(async () => roue(rendu, libelle).props.onAccessibilityAction({ nativeEvent: { actionName } }));
const choisirHeure = async (rendu, actuelle, raccourci) => {
  await appuyer(rendu, ligne(actuelle));
  await appuyer(rendu, raccourci);
  await appuyer(rendu, 'Valider');
};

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
  configurerHorloge({ decalages: [{ depuis: '2026-01-01T00:00:00Z', minutes: 60 }] });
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
afterEach(() => {
  oublierHorloge();
  jest.restoreAllMocks();
});

describe('règle de l’heure', () => {
  test('seules les heures et les minutes de l’horloge sont lisibles', () => {
    expect(['00:00', '08:00', '23:59'].every(heureLisible)).toBe(true);
    expect(['25:00', '24:00', '12:60', '14', '', undefined].some(heureLisible)).toBe(false);
  });

  test('une heure illisible est refusée, jamais remplacée ; le jour est contrôlé d’abord', () => {
    expect(verifierEcheance({ jour: dansJours(3), heure: '25:00' })).toEqual({ erreur: 'heureInvalide' });
    expect(verifierEcheance({ jour: dansJours(3), heure: '' })).toEqual({ erreur: 'heureInvalide' });
    expect(verifierEcheance({ jour: '', heure: '25:00' })).toEqual({ erreur: 'dateRequise' });
  });
  test('l’heure doit être à venir et à moins d’un an, dans le fuseau de l’école', () => {
    const maintenant = new Date('2027-01-01T13:20:00Z');
    expect(verifierEcheance({ jour: '2027-01-01', heure: '14:20' }, maintenant)).toEqual({ erreur: 'datePassee' });
    expect(verifierEcheance({ jour: '2027-01-01', heure: '14:21' }, maintenant).instant.toISOString()).toBe('2027-01-01T13:21:00.000Z');
    expect(verifierEcheance({ jour: '2028-01-02', heure: '14:21' }, maintenant)).toEqual({ erreur: 'dateLoin' });
  });
});

describe('donner un devoir', () => {
  test('23 h 59 affiché, quatre raccourcis dans la feuille, 18 h après validation', async () => {
    const rendu = await donner();
    expect(roue(rendu, 'Heures')).toBeUndefined();
    await appuyer(rendu, ligne('23:59'));
    const raccourcis = parRole(rendu, 'radio').map((n) => n.props.accessibilityLabel);
    expect(raccourcis.slice(raccourcis.indexOf(MINUIT), raccourcis.indexOf(MINUIT) + 4)).toEqual([MINUIT, HUIT, heure('12:00', 'fr'), DIX_HUIT]);
    expect(cochees(rendu)).toContain(MINUIT);
    await appuyer(rendu, DIX_HUIT);
    expect(cochees(rendu)).toContain(DIX_HUIT);
    expect(bouton(rendu, ligne('23:59'))).toBeDefined();
    await appuyer(rendu, 'Valider');
    expect(bouton(rendu, ligne('18:00'))).toBeDefined();
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_limite).toBe(a(3, '18:00'));
  });

  test('les deux roues choisissent une heure à la minute près, dans le fuseau de l’école', async () => {
    const rendu = await donner();
    await appuyer(rendu, ligne('23:59'));
    await appuyer(rendu, DIX_HUIT);
    await cran(rendu, 'Heures', 'decrement');
    await cran(rendu, 'Minutes', 'increment');
    await appuyer(rendu, 'Valider');
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_limite).toBe(a(3, '17:01'));
  });

  test.each(['25:00', '14', ''])('heure illisible « %s » : la phrase apparaît sous l’heure et la feuille permet de corriger', async (saisie) => {
    const onChanger = jest.fn();
    const rendu = await monter(ChoixEcheance, { libelle: TX.dateLimite, libelleHeure: TX.heure, valeur: { jour: dansJours(3), heure: saisie }, erreur: TX.heureInvalide, onChanger });
    expect(bouton(rendu, ligne()).props.accessibilityHint).toBe(TX.heureInvalide);
    expect(date(rendu).props.erreur).toBeFalsy();
    expect(texteEcrit(rendu).split(TX.heureInvalide)).toHaveLength(2);
    await choisirHeure(rendu, undefined, HUIT);
    expect(onChanger).toHaveBeenCalledWith({ jour: dansJours(3), heure: '08:00' });
  });

  test('date absente : la phrase est annoncée sous la date et rien ne part', async () => {
    const rendu = await donner(0);
    await choisirHeure(rendu, '23:59', HUIT);
    await appuyer(rendu, TX.publier);
    expect(date(rendu).props.erreur).toBe(TX.dateRequise);
    expect(bouton(rendu, ligne('08:00')).props.accessibilityHint).toBeFalsy();
    expect(texteEcrit(rendu)).not.toContain(TX.heureInvalide);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(TX.dateRequise);
    expect(envois()).toHaveLength(0);
  });

  test('fermer la feuille sans valider conserve la dernière heure validée', async () => {
    const rendu = await donner();
    await appuyer(rendu, ligne('23:59'));
    await appuyer(rendu, HUIT);
    await appuyer(rendu, 'Fermer');
    expect(roue(rendu, 'Heures')).toBeUndefined();
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_limite).toBe(a(3, '23:59'));
  });

  test('la règle de retard utilise la roue pour régler la fermeture des dépôts', async () => {
    const rendu = await donner();
    await appuyer(rendu, TX.plusOptions);
    await appuyer(rendu, TX.regles.delai);
    await choisirJour(rendu, 3, TX.finDepots);
    await appuyer(rendu, ligne('23:59', TX.heureFin));
    await appuyer(rendu, HUIT);
    await appuyer(rendu, 'Valider');
    await appuyer(rendu, TX.publier);
    expect(envois()).toHaveLength(0);
    expect(date(rendu, TX.finDepots).props.erreur).toBe(TX.fermetureAvant);
    await choisirJour(rendu, 4, TX.finDepots);
    await appuyer(rendu, TX.publier);
    expect(envois()[0].date_fermeture).toBe(a(4, '08:00'));
  });
});

describe('donner plus de temps', () => {
  test('l’heure posée depuis le site s’affiche dans les roues et reste si seul le jour change', async () => {
    const rendu = await donnerTemps('14:20');
    await appuyer(rendu, ligne('14:20'));
    expect(roue(rendu, 'Heures').props.accessibilityValue.now).toBe(14);
    expect(roue(rendu, 'Minutes').props.accessibilityValue.now).toBe(20);
    await appuyer(rendu, 'Valider');
    await appuyer(rendu, TX.enregistrerDate);
    expect(texteEcrit(rendu)).toContain(TX.plusTard);
    await choisirJour(rendu, 6);
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toEqual([{ date_limite: a(6, '14:20') }]);
  });

  test('le même jour, une heure plus tôt est refusée, une heure plus tard est acceptée', async () => {
    const rendu = await donnerTemps('12:00');
    await choisirHeure(rendu, '12:00', HUIT);
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toHaveLength(0);
    expect(date(rendu).props.erreur).toBe(TX.plusTard);
    await choisirHeure(rendu, '08:00', DIX_HUIT);
    await appuyer(rendu, TX.enregistrerDate);
    expect(envois()).toEqual([{ date_limite: a(3, '18:00') }]);
  });
});

test('les deux langues ont les mêmes textes', () => {
  expect(Object.keys(en.devoirsEnseignant)).toEqual(Object.keys(fr.devoirsEnseignant));
});

test('« Valider » pendant que la roue tourne prend l’heure affichée', async () => {
  const rendu = await donner();
  await appuyer(rendu, ligne('23:59'));
  for (const [libelle, n] of [['Heures', 14], ['Minutes', 21]]) {
    const liste = rendu.root.findAll((x) => x.type === Roue && x.props.libelle === libelle)[0].findByType(ScrollView).props;
    act(() => {
      liste.onScrollBeginDrag();
      liste.onScroll({ nativeEvent: { contentOffset: { y: n * liste.snapToInterval } } });
    });
  }
  await appuyer(rendu, 'Valider');
  expect(texteEcrit(rendu)).toContain(heure('14:21', 'fr'));
});
