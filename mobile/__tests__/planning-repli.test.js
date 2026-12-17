// Rôle : repli d'accessibilité de la Semaine (lot 13n) : seuil du texte agrandi, TalkBack lu puis suivi, écouteur retiré ; l'écran montre la liste par jour en repli, la grille sinon, le Mois inchangé, et deux onglets.
import { doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const mockRepli = { actif: false };
const mockPlanning = { vue: 'grille' };
const { act, monter } = doublerEcrans(jest, {});
jest.doMock('../src/semaine/GrilleSemaine', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: () => <Text>GRILLE</Text> };
});
jest.doMock('../src/semaine/VueMois', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: () => <Text>MOIS</Text> };
});
jest.doMock('../src/semaine/CarteSeance', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: ({ seance }) => <Text>{`CARTE ${seance.id}`}</Text> };
});

const mockSeance = { id: 7, date: '2026-12-14', start: new Date(2026, 11, 14, 9), end: new Date(2026, 11, 14, 11) };
jest.doMock('../src/semaine/repli', () => ({ useSemaineEnListe: () => mockRepli.actif }));
jest.doMock('../src/semaine/usePlanning', () => ({
  __esModule: true,
  AUCUNE: [],
  VUES: ['grille', 'mois'],
  default: () => ({
    vue: mockPlanning.vue,
    parMois: mockPlanning.vue === 'mois',
    choisirVue: () => {},
    lundi: new Date(2026, 11, 14),
    mois: new Date(2026, 11, 1),
    jourChoisi: '2026-12-14',
    setJourChoisi: () => {},
    resultat: { cle: 'x', seances: [mockSeance], evenements: [], examens: [], erreur: false, horsLigne: null },
    aJour: true,
    rafraichit: false,
    rafraichir: () => {},
    avancer: () => {},
    revenir: () => {},
    actuel: true,
  }),
}));

describe('seuil et TalkBack', () => {
  const { SEUIL_LISTE, semaineEnListe } = jest.requireActual('../src/semaine/repli');

  test('la liste à partir de 1,3, le premier cran au-dessus du plafond de la grille (1,2)', () => {
    expect(SEUIL_LISTE).toBe(1.3);
    expect(semaineEnListe(1, false)).toBe(false);
    expect(semaineEnListe(1.2, false)).toBe(false);
    expect(semaineEnListe(1.3, false)).toBe(true);
    expect(semaineEnListe(2, false)).toBe(true);
    // Échelle illisible : comme 1
    expect(semaineEnListe(undefined, false)).toBe(false);
  });

  test('TalkBack actif : la liste, même à l’échelle 1', () => {
    expect(semaineEnListe(1, true)).toBe(true);
  });
});

describe('le hook suit TalkBack', () => {
  const { AccessibilityInfo, Dimensions, Text } = require('react-native');
  const { useSemaineEnListe } = jest.requireActual('../src/semaine/repli');
  function Sonde() {
    return <Text>{useSemaineEnListe() ? 'LISTE' : 'GRILLE'}</Text>;
  }
  let ecouteur;
  const retirer = jest.fn();

  beforeEach(() => {
    Dimensions.set({ window: { width: 390, height: 844, scale: 3, fontScale: 1 }, screen: { width: 390, height: 844, scale: 3, fontScale: 1 } });
    retirer.mockClear();
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((nom, f) => {
      if (nom === 'screenReaderChanged') ecouteur = f;
      return { remove: retirer };
    });
  });

  test('lu à l’ouverture, puis suivi écran ouvert ; l’écouteur est retiré au démontage', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValueOnce(false);
    const rendu = await monter(Sonde);
    expect(texteEcrit(rendu)).toBe('GRILLE');
    await act(async () => ecouteur(true));
    expect(texteEcrit(rendu)).toBe('LISTE');
    await act(async () => ecouteur(false));
    expect(texteEcrit(rendu)).toBe('GRILLE');
    await act(async () => rendu.unmount());
    expect(retirer).toHaveBeenCalledTimes(1);
  });

  test('TalkBack déjà actif : la liste dès l’ouverture ; une lecture en échec compte comme éteint', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValueOnce(true);
    expect(texteEcrit(await monter(Sonde))).toBe('LISTE');
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockRejectedValueOnce(new Error('indisponible'));
    expect(texteEcrit(await monter(Sonde))).toBe('GRILLE');
  });
});

describe('l’écran Planning', () => {
  const montrerPlanning = () => require('../src/app/(onglets)/semaine').default;

  test.each([
    [false, 'grille', 'GRILLE'],
    [true, 'grille', 'CARTE 7'],
    [false, 'mois', 'MOIS'],
    [true, 'mois', 'MOIS'],
  ])('repli %s, vue %s : %s', async (actif, vue, attendu) => {
    mockRepli.actif = actif;
    mockPlanning.vue = vue;
    const rendu = await monter(montrerPlanning());
    expect(texteEcrit(rendu)).toContain(attendu);
  });

  test('en repli, deux onglets, « Semaine » reste choisi', async () => {
    mockRepli.actif = true;
    mockPlanning.vue = 'grille';
    const rendu = await monter(montrerPlanning());
    const onglets = parRole(rendu, 'tab');
    expect(onglets).toHaveLength(2);
    expect(onglets.map((o) => o.props.accessibilityState.selected)).toEqual([true, false]);
    expect(texteEcrit(rendu)).not.toContain('GRILLE');
  });
});
