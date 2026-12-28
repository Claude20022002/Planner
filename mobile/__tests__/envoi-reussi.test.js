// Rôle : confirmation d'un envoi (retours d'essai du 28 déc., § 4.3 et § 4.3 bis) : une vibration et une annonce par phrase, la barre toujours derrière ce qui est parti, pleine seulement après la réponse, rien qui file après un refus, état final sous mouvement réduit.
import { AccessibilityInfo } from 'react-native';
import { act, create } from 'react-test-renderer';
import { bouton, parRole, texteEcrit } from '../aides-test/ecrans';
import '../src/i18n';
import EnvoiReussi from '../src/ui/EnvoiReussi';
import ProgressionEnvoi, { PART_AVANT_REPONSE, partDessinee } from '../src/ui/ProgressionEnvoi';
import { DUREE_MS, DUREE_RAPIDE_MS } from '../src/ui/mouvement';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
const mockReduire = { valeur: false };
const mockFocus = { valeur: true };
jest.mock('expo-router', () => ({
  useFocusEffect: (effet) => require('react').useEffect(() => (mockFocus.valeur ? effet() : undefined), [effet, mockFocus.valeur]),
}));
const mockCibles = [];
const mockReussir = jest.fn();
jest.mock('../src/ui/haptique', () => ({ reussir: () => mockReussir(), toucher: jest.fn() }));
jest.mock('lucide-react-native/icons/check', () => 'Check');
jest.mock('react-native-reanimated', () => {
  const { useState } = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (c) => c },
    useReducedMotion: () => mockReduire.valeur,
    useSharedValue: (depart) => useState(() => { let v = depart; return { get: () => v, set: (n) => { v = n?.vers ?? n; mockCibles.push(n); } }; })[0],
    useAnimatedStyle: (f) => f(),
    withTiming: (vers, reglages) => ({ vers, ...reglages }),
    withDelay: (attente, suite) => ({ ...suite, attente }),
    Easing: { bezier: () => 'charte', in: () => 'accelere', cubic: 'cubique' },
  };
});

let annonce;
beforeEach(() => {
  jest.useFakeTimers();
  mockReduire.valeur = false;
  mockCibles.length = 0;
  mockReussir.mockClear();
  annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  annonce.mockClear();
});
afterEach(() => { annonce.mockRestore(); jest.useRealTimers(); });

const rendre = (element) => { let r; act(() => { r = create(element); }); return r; };
const suivre = (r, element) => act(() => r.update(element));
const barre = (r) => parRole(r, 'progressbar')[0];
const derniere = () => mockCibles[mockCibles.length - 1];
const PHRASE = 'Votre copie est arrivée.';

describe('la coche', () => {
  test('sans phrase, rien ; une phrase, une vibration et une annonce, même après un nouveau rendu', () => {
    const r = rendre(<EnvoiReussi>{''}</EnvoiReussi>);
    expect(r.toJSON()).toBeNull();
    expect(mockReussir).not.toHaveBeenCalled();
    suivre(r, <EnvoiReussi>{PHRASE}</EnvoiReussi>);
    suivre(r, <EnvoiReussi>{PHRASE}</EnvoiReussi>);
    expect(texteEcrit(r)).toContain(PHRASE);
    expect(mockReussir).toHaveBeenCalledTimes(1);
    expect(annonce.mock.calls).toEqual([[PHRASE]]);
  });

  test('un second envoi réussi le redit', () => {
    const r = rendre(<EnvoiReussi>{PHRASE}</EnvoiReussi>);
    suivre(r, <EnvoiReussi>{''}</EnvoiReussi>);
    suivre(r, <EnvoiReussi>{PHRASE}</EnvoiReussi>);
    expect(annonce).toHaveBeenCalledTimes(2);
  });

  test('le rond, puis la coche : 320 ms en tout', () => {
    rendre(<EnvoiReussi>{PHRASE}</EnvoiReussi>);
    const [rond, coche] = mockCibles.filter((c) => c?.vers === 1);
    expect(rond).toMatchObject({ duration: DUREE_MS });
    expect(rond.attente).toBeUndefined();
    expect(coche).toMatchObject({ duration: DUREE_MS, attente: DUREE_RAPIDE_MS });
    expect(DUREE_MS + DUREE_RAPIDE_MS).toBe(320);
  });

  test('mouvement réduit : l’état final, sans animation ; la vibration et l’annonce restent', () => {
    mockReduire.valeur = true;
    rendre(<EnvoiReussi>{PHRASE}</EnvoiReussi>);
    expect(mockCibles.every((c) => c === 1)).toBe(true);
    expect(mockReussir).toHaveBeenCalledTimes(1);
    expect(annonce).toHaveBeenCalledTimes(1);
  });
});

describe('la barre', () => {
  test('dessinée derrière ce qui est vraiment parti, jamais pleine avant la réponse', () => {
    for (const p of [0, 1, 25, 50, 99, 100, 140]) expect(partDessinee(p)).toBeLessThanOrEqual(Math.min(p, 100) / 100);
    expect(partDessinee(100)).toBe(PART_AVANT_REPONSE);
    expect(PART_AVANT_REPONSE).toBeLessThan(1);
  });

  test('le lecteur d’écran reçoit le vrai pourcentage ; tout parti, on dit la vérification', () => {
    const r = rendre(<ProgressionEnvoi pourcent={40} onArreter={() => {}} />);
    expect(barre(r).props.accessibilityValue).toEqual({ min: 0, max: 100, now: 40 });
    expect(texteEcrit(r)).toContain('Envoi : 40 %');
    expect(derniere().vers).toBeCloseTo(0.34);
    suivre(r, <ProgressionEnvoi pourcent={100} onArreter={() => {}} />);
    expect(texteEcrit(r)).toContain('vérification en cours');
    expect(bouton(r, 'Arrêter')).toBeUndefined();
    expect(derniere().vers).toBe(PART_AVANT_REPONSE);
  });

  test('à la réponse, elle file en accélérant, puis la coche, en moins d’une demi-seconde', () => {
    const r = rendre(<ProgressionEnvoi pourcent={60} />);
    suivre(r, <ProgressionEnvoi pourcent={null} recu={PHRASE} />);
    expect(derniere()).toMatchObject({ vers: 1, duration: DUREE_MS, easing: 'accelere' });
    expect(barre(r)).toBeDefined();
    expect(mockReussir).not.toHaveBeenCalled();
    expect(DUREE_MS).toBeLessThan(500);
    act(() => jest.advanceTimersByTime(DUREE_MS));
    expect(barre(r)).toBeUndefined();
    expect(texteEcrit(r)).toContain(PHRASE);
    expect(mockReussir).toHaveBeenCalledTimes(1);
  });

  test('un refus ou un arrêt : elle disparaît sans filer, sans coche ni vibration', () => {
    const r = rendre(<ProgressionEnvoi pourcent={60} />);
    suivre(r, <ProgressionEnvoi pourcent={null} />);
    act(() => jest.advanceTimersByTime(1000));
    expect(r.toJSON()).toBeNull();
    expect(mockCibles.some((c) => c?.vers === 1 || c === 1)).toBe(false);
    expect(mockReussir).not.toHaveBeenCalled();
  });

  test('un nouvel envoi repart de zéro ; un écran quitté pendant la course n’annonce rien', () => {
    const r = rendre(<ProgressionEnvoi pourcent={80} />);
    suivre(r, <ProgressionEnvoi pourcent={null} />);
    mockCibles.length = 0;
    suivre(r, <ProgressionEnvoi pourcent={5} />);
    expect(mockCibles[0]).toBe(0);
    suivre(r, <ProgressionEnvoi pourcent={null} recu={PHRASE} />);
    act(() => r.unmount());
    act(() => jest.advanceTimersByTime(1000));
    expect(annonce).not.toHaveBeenCalled();
  });

  test('mouvement réduit : elle suit l’envoi sans glisser, puis la coche tout de suite', () => {
    mockReduire.valeur = true;
    const r = rendre(<ProgressionEnvoi pourcent={50} />);
    expect(derniere()).toBeCloseTo(0.425);
    suivre(r, <ProgressionEnvoi pourcent={null} recu={PHRASE} />);
    expect(barre(r)).toBeUndefined();
    expect(texteEcrit(r)).toContain(PHRASE);
  });
});

test('reçu laissé pour l’écran de retour : montré et annoncé une fois, parti quand on y revient plus tard', () => {
  const { laisserMessage, useMessageLaisse } = require('../src/ui/messageLaisse');
  const Absences = () => <EnvoiReussi>{useMessageLaisse('absences')}</EnvoiReussi>;
  laisserMessage('absences', PHRASE);
  const r = rendre(<Absences />);
  expect(texteEcrit(r)).toContain(PHRASE);
  mockFocus.valeur = false;
  suivre(r, <Absences />);
  mockFocus.valeur = true;
  suivre(r, <Absences />);
  expect(r.toJSON()).toBeNull();
  expect(annonce).toHaveBeenCalledTimes(1);
  expect(mockReussir).toHaveBeenCalledTimes(1);
});

test('une seule annonce : aucun écran ne garde un reçu en texte simple ni ne l’annonce lui-même', () => {
  const { readdirSync, readFileSync } = require('fs');
  const { join } = require('path');
  const racine = join(__dirname, '../src');
  const fichiers = readdirSync(racine, { recursive: true }).map(String).filter((f) => f.endsWith('.jsx'));
  // Le formulaire et la liste des devoirs du prof (COU-16) et les stages encadrés (MOB-23) : à l'étape 5 du plan
  const ALaSuite = /enseignant[\\/](devoirs[\\/]PartieDevoirs|stages[\\/])/;
  const fautifs = fichiers.filter((f) => !ALaSuite.test(f) && /\{recu \? <Text|<Text[^>]*>\{recu\}<\/Text>/.test(readFileSync(join(racine, f), 'utf8')));
  // Une suppression n'a pas de coche (plan, § 4.3)
  expect(fautifs.filter((f) => !/PartieDisponibilites/.test(f))).toEqual([]);
});
