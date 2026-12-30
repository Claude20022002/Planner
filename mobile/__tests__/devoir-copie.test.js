// Rôle : copie d'un devoir (audit MOB-15, G5-7 et G5-11) : les réponses commencées survivent à un retour, et l'envoi d'un fichier montre son avancée et s'arrête.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7' };
const { act, monter } = doublerEcrans(jest, { parametres });
jest.mock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_ACTIFS: true, DEVOIRS_FICHIER_ACTIFS: true }));

const QUESTIONS = [
  { index: 0, type: 'TEXT', question: 'Nommez un liant.' },
  { index: 1, type: 'ABCD', question: 'Lequel est un métal ?', choix: ['Bois', 'Fer'] },
];
const devoir = (plus = {}) => ({ devoir: { titre: 'Devoir fictif', ouvert: true, date_limite: '2026-12-20T18:00:00' }, questions: QUESTIONS, rendu: null, ...plus });
const mockDonnees = { chargerDevoir: jest.fn(), rendreDevoir: jest.fn() };
jest.doMock('../src/api/donnees', () => mockDonnees);
const mockCopie = { choisirCopie: jest.fn(), envoyerCopie: jest.fn() };
jest.doMock('../src/devoir/copie', () => mockCopie);
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), entetesAuthentifies: () => ({}) }));

const Ecran = require('../src/app/devoir/[id]').default;
const { lireCache, viderCache } = require('../src/cache');
const champ = (rendu) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function')[0];
const coches = (rendu) => parRole(rendu, 'radio').map((n) => n.props.accessibilityState.checked);
const choisir = (rendu, rang) => rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && typeof n.props.onPress === 'function' && n.props.className)[rang].props.onPress();

describe('réponses commencées (G5-7)', () => {
  beforeEach(async () => {
    await viderCache();
    delete parametres.type;
    mockDonnees.chargerDevoir.mockResolvedValue(devoir());
  });
  const commencer = async () => {
    const rendu = await monter(Ecran);
    await act(async () => champ(rendu).props.onChangeText('Le ciment'));
    await act(async () => choisir(rendu, 1));
    expect(coches(rendu)).toEqual([false, true]);
    return rendu;
  };

  test('quitter puis revenir : les réponses sont là, et l’écran le dit', async () => {
    const rendu = await commencer();
    expect(texteEcrit(rendu)).not.toContain('reprises');
    await act(async () => rendu.unmount());
    const retour = await monter(Ecran);
    expect(champ(retour).props.value).toBe('Le ciment');
    expect(coches(retour)).toEqual([false, true]);
    expect(texteEcrit(retour)).toContain('Vos réponses commencées ont été reprises');
  });

  test('un échec du rendu garde le brouillon ; rendu, il est effacé', async () => {
    const alerte = jest.spyOn(Alert, 'alert').mockImplementation((_titre, _message, boutons) => boutons[1].onPress());
    const rendu = await commencer();
    mockDonnees.rendreDevoir.mockRejectedValueOnce(new Error('réseau')).mockResolvedValueOnce({});
    await act(async () => bouton(rendu, 'Rendre ma copie').props.onPress());
    expect((await lireCache('devoir-brouillon-7')).donnees.reponses).toEqual(['Le ciment', 1]);
    await act(async () => bouton(rendu, 'Rendre ma copie').props.onPress());
    expect(mockDonnees.rendreDevoir).toHaveBeenLastCalledWith('7', ['Le ciment', 1]);
    expect(await lireCache('devoir-brouillon-7')).toBeNull();
    alerte.mockRestore();
  });

  test('un devoir changé entre-temps ne reprend pas les réponses d’une autre version ; un devoir clos oublie le brouillon', async () => {
    const premier = await commencer();
    await act(async () => premier.unmount());
    mockDonnees.chargerDevoir.mockResolvedValue(devoir({ questions: [{ ...QUESTIONS[0], question: 'Nommez un granulat.' }, QUESTIONS[1]] }));
    const change = await monter(Ecran);
    expect(champ(change).props.value).toBe('');
    expect(await lireCache('devoir-brouillon-7')).not.toBeNull();
    mockDonnees.chargerDevoir.mockResolvedValue(devoir({ devoir: { titre: 'Devoir fictif', ouvert: false, date_limite: '2026-12-01T18:00:00' } }));
    await monter(Ecran);
    expect(await lireCache('devoir-brouillon-7')).toBeNull();
  });
});

describe('copie en fichier (G5-11)', () => {
  const FICHIER = { ok: true, uri: 'file:///cache/fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' };
  let envoi;
  beforeEach(() => {
    jest.useFakeTimers();
    parametres.type = 'fichier';
    mockPlanner.mockReset().mockResolvedValue({ devoir: { titre: 'Rapport fictif' }, enonce: null, copie: null, rendu: null });
    mockCopie.choisirCopie.mockReset().mockResolvedValue(FICHIER);
    mockCopie.envoyerCopie.mockReset().mockImplementation((id, fichier, options) => new Promise((resoudre) => {
      envoi = { ...options, resoudre };
      options.signal.addEventListener('abort', () => resoudre({ ok: false, raison: 'arrete' }));
    }));
  });
  afterEach(() => jest.useRealTimers());
  const barre = (rendu) => parRole(rendu, 'progressbar')[0];
  const partir = async () => {
    const rendu = await monter(Ecran);
    await act(async () => { bouton(rendu, 'Rendre ma copie').props.onPress(); });
    await act(async () => { bouton(rendu, 'Choisir un fichier').props.onPress(); });
    return rendu;
  };

  test('pourcentage après une seconde, « Arrêter » après dix, plus rien à arrêter à 100 %', async () => {
    const rendu = await partir();
    act(() => { envoi.surProgression(25); jest.advanceTimersByTime(999); });
    expect(barre(rendu)).toBeUndefined();
    act(() => jest.advanceTimersByTime(1));
    expect(barre(rendu).props.accessibilityValue).toEqual({ min: 0, max: 100, now: 25 });
    expect(texteEcrit(rendu)).toContain('Envoi : 25 %');
    act(() => jest.advanceTimersByTime(8999));
    expect(bouton(rendu, 'Arrêter')).toBeUndefined();
    act(() => jest.advanceTimersByTime(1));
    expect(bouton(rendu, 'Arrêter')).toBeDefined();
    act(() => envoi.surProgression(100));
    expect(bouton(rendu, 'Arrêter')).toBeUndefined();
    expect(texteEcrit(rendu)).not.toContain('Votre copie est arrivée.');
    await act(async () => envoi.resoudre({ ok: true }));
    expect(barre(rendu)).toBeUndefined();
    expect(texteEcrit(rendu)).toContain('Votre copie est arrivée.');
    expect(mockPlanner).toHaveBeenCalledTimes(2);
  });

  test('« Arrêter » : l’écran relit le devoir et propose de renvoyer le même fichier', async () => {
    const rendu = await partir();
    act(() => jest.advanceTimersByTime(10_000));
    await act(async () => bouton(rendu, 'Arrêter').props.onPress());
    expect(envoi.signal.aborted).toBe(true);
    expect(texteEcrit(rendu)).toContain('Envoi arrêté.');
    expect(texteEcrit(rendu)).not.toContain('Votre copie est arrivée.');
    expect(mockPlanner).toHaveBeenCalledTimes(2);
    await act(async () => { bouton(rendu, 'Renvoyer « fictif.pdf »').props.onPress(); });
    expect(mockCopie.envoyerCopie).toHaveBeenCalledTimes(2);
    expect(mockCopie.choisirCopie).toHaveBeenCalledTimes(1);
    await act(async () => envoi.resoudre({ ok: false, raison: 'echec' }));
    expect(texteEcrit(rendu)).toContain('Votre copie n’a pas été envoyée. Le fichier est conservé. Réessayez.');
  });
});
