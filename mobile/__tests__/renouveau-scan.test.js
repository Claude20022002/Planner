// Rôle : règles du scan du renouveau : la route et son lien dans le hub, l'aiguillage du code lu (appel, quiz du
// Studio, partie ClassQuiz, session de jeu) avec son verrou, le message distinct d'un échec réseau, le rendu des
// états sur le fond sombre de la caméra, et les contrastes qui justifient le thème imposé.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: { View }, useReducedMotion: () => true };
});
jest.mock('../src/ui/haptique', () => ({ toucher: () => {} }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
// Le scan réutilise les modules de l'existant, qui chargent le lecteur de quiz et le navigateur intégré
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('expo-screen-capture', () => ({ addScreenshotListener: jest.fn(() => ({ remove: jest.fn() })) }));
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn() }));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/api/donnees', () => ({
  chargerPartiesQuiz: jest.fn(),
  chargerConfigQuiz: jest.fn(),
  rejoindreQuizStudio: jest.fn(),
  rejoindreSessionJeu: jest.fn(),
}));

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

const RACINE = path.join(__dirname, '..');
const lire = (...morceaux) => fs.readFileSync(path.join(RACINE, ...morceaux), 'utf8');

// Les icônes Lucide sont des modules ESM que jest ne transforme pas : un composant vide par chemin, lus dans la table
const NOMS_ICONES = [...lire('src', 'renouveau', 'icones.js').matchAll(/lucide-react-native\/icons\/([a-z0-9-]+)/g)].map((trouvaille) => trouvaille[1]);
for (const nom of NOMS_ICONES) jest.doMock(`lucide-react-native/icons/${nom}`, () => ({ __esModule: true, default: () => null }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const { default: useScan, estHorsLigne } = require('../src/renouveau/useScan');
const { sourceClassQuiz } = require('../src/quiz/classQuiz');
const { planner } = require('../src/api/client');
const { chargerPartiesQuiz, chargerConfigQuiz, rejoindreQuizStudio, rejoindreSessionJeu } = require('../src/api/donnees');
const { definirOrigine } = require('../src/config');
const WebBrowser = require('expo-web-browser');
const Scan = require('../src/renouveau/Scan').default;
const Viseur = require('../src/renouveau/Viseur').default;
const DemandePermission = require('../src/renouveau/DemandePermission').default;
const ResultatScan = require('../src/renouveau/ResultatScan').default;
const ApercuScan = require('../src/renouveau/ApercuScan').default;
const { ThemeImpose, useMode, useTheme } = require('../src/renouveau/Theme');
const { THEMES, couleursStatut } = require('../src/renouveau/jetons');
const { contraste } = require('../../shared/couleurs.js');
const SansReseau = require('lucide-react-native/icons/wifi-off').default;
const Alerte = require('lucide-react-native/icons/circle-alert').default;

const ORIGINE = 'https://ecole.exemple.test';
const ORIGINE_QUIZ = 'https://quiz.exemple.test';
const SEANCE = { cours: 'Mathématiques', heure_debut: '10:15', heure_fin: '11:45', salle: 'B12' };

const attendre = () => act(async () => { await new Promise((resoudre) => setTimeout(resoudre, 0)); });

/** Monte un composant qui ne fait qu'appeler le hook : ce qu'il rend est lu dans `capture.courant` */
const monterScan = async () => {
  const capture = {};
  function Essai() {
    capture.courant = useScan();
    return null;
  }
  await act(async () => { create(<ThemeImpose><Essai /></ThemeImpose>); });
  await attendre();
  return capture;
};
const lireCode = async (capture, data) => { await act(async () => { await capture.courant.lire({ data }); }); };

const monter = (Composant, proprietes) => {
  let rendu;
  act(() => { rendu = create(<ThemeImpose><Composant {...proprietes} /></ThemeImpose>); });
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((noeud) => [].concat(noeud.props.children).join(''));
const nombre = (rendu, Composant) => rendu.root.findAllByType(Composant).length;

beforeEach(() => {
  jest.resetAllMocks();
  mockRouter.canGoBack.mockReturnValue(true);
  WebBrowser.openBrowserAsync.mockResolvedValue({ type: 'opened' });
  chargerConfigQuiz.mockResolvedValue({ actif: false, url: null });
  sourceClassQuiz.oublier();
  definirOrigine(ORIGINE);
});

describe('la route et le hook', () => {
  test('le scan existe, le hub y mène, et la caméra reste dans la route', () => {
    expect(fs.existsSync(path.join(RACINE, 'src', 'app', 'renouveau', 'scan.jsx'))).toBe(true);
    expect(lire('src', 'app', 'renouveau', 'index.jsx')).toContain("{ cle: 'scan', route: '/renouveau/scan' }");
    expect(lire('src', 'renouveau', 'useScan.js')).not.toMatch(/expo-camera/);
    expect(lire('src', 'app', 'renouveau', 'scan.jsx')).toMatch(/expo-camera/);
  });

  test('un échec réseau se distingue d’un refus du serveur', () => {
    expect(estHorsLigne({ code: 'RESEAU', statut: 0 })).toBe(true);
    expect(estHorsLigne({ statut: 0, code: 'CONFIG_HTTP' })).toBe(false);
    expect(estHorsLigne({ statut: 409, code: 'AUTRE_TELEPHONE' })).toBe(false);
    expect(estHorsLigne(undefined)).toBe(false);
  });
});

describe('l’aiguillage du code lu', () => {
  test('appel : la présence est enregistrée, avec le détail de la séance', async () => {
    planner.mockResolvedValue({ seance: SEANCE });
    const capture = await monterScan();
    await lireCode(capture, '42.1739.essai');
    expect(planner).toHaveBeenCalledWith('/presences/scanner', { method: 'POST', body: { code: '42.1739.essai' } });
    expect(capture.courant.resultat).toEqual({ ok: true, texte: 'renouveau:scan.ok', detail: ['Mathématiques', '10:15–11:45', 'B12'] });
  });

  test('appel : déjà présent, le texte le dit', async () => {
    planner.mockResolvedValue({ deja: true, seance: SEANCE });
    const capture = await monterScan();
    await lireCode(capture, '42.1739.essai');
    expect(capture.courant.resultat.texte).toBe('renouveau:scan.deja');
  });

  test('hors connexion : un message distinct, jamais celui du refus', async () => {
    planner.mockRejectedValue({ code: 'RESEAU', statut: 0 });
    const capture = await monterScan();
    await lireCode(capture, '42.1739.essai');
    expect(capture.courant.resultat).toEqual({ ok: false, horsLigne: true, texte: 'renouveau:scan.horsLigne' });
    expect(capture.courant.resultat.texte).not.toBe('renouveau:scan.erreur');
  });

  test('refus pour un autre téléphone : le message du serveur et l’action de changement', async () => {
    planner.mockRejectedValue({ statut: 409, message: 'Compte lié à un autre téléphone' });
    const capture = await monterScan();
    await lireCode(capture, '42.1739.essai');
    expect(capture.courant.resultat).toEqual({ ok: false, texte: 'Compte lié à un autre téléphone', changement: true });
  });

  test('un code vide ou qui n’est pas un texte n’envoie rien', async () => {
    const capture = await monterScan();
    await lireCode(capture, undefined);
    await lireCode(capture, '');
    expect(planner).not.toHaveBeenCalled();
  });

  test('un seul envoi par code lu, et plus rien tant que le résultat est affiché', async () => {
    let liberer;
    planner.mockImplementation(() => new Promise((resoudre) => { liberer = resoudre; }));
    const capture = await monterScan();
    const premier = capture.courant.lire({ data: 'essai-1' });
    const second = capture.courant.lire({ data: 'essai-1' });
    await attendre();
    expect(planner).toHaveBeenCalledTimes(1);
    planner.mockResolvedValue({ seance: SEANCE });
    await act(async () => { liberer({ seance: SEANCE }); await premier; await second; });
    expect(capture.courant.resultat.ok).toBe(true);
    await lireCode(capture, 'essai-2');
    expect(planner).toHaveBeenCalledTimes(1);
    act(() => { capture.courant.recommencer(); });
    expect(capture.courant.resultat).toBeNull();
    await lireCode(capture, 'essai-2');
    expect(planner).toHaveBeenCalledTimes(2);
  });

  test('session de jeu : la session est rejointe, puis l’écran du jeu', async () => {
    rejoindreSessionJeu.mockResolvedValue({ mode: 'collectif', id_session_jeu: 12 });
    const capture = await monterScan();
    await lireCode(capture, `${ORIGINE}/jeux/session/AB12CD`);
    expect(rejoindreSessionJeu).toHaveBeenCalledWith('AB12CD');
    expect(mockRouter.replace).toHaveBeenCalledWith('/jeu-direct/12');
    expect(planner).not.toHaveBeenCalled();
  });

  test('quiz du Studio en direct : l’écran de l’application', async () => {
    rejoindreQuizStudio.mockResolvedValue({ mode: 'direct', id_session: 34 });
    const capture = await monterScan();
    await lireCode(capture, `${ORIGINE}/quiz/code/AB12CD`);
    expect(rejoindreQuizStudio).toHaveBeenCalledWith('AB12CD');
    expect(mockRouter.replace).toHaveBeenCalledWith('/quiz-direct/34');
  });

  test('quiz du Studio sans direct : le site l’ouvre, puis le scan se ferme derrière', async () => {
    rejoindreQuizStudio.mockRejectedValue(new Error('code inconnu'));
    planner.mockResolvedValue({ code: 'essai' });
    const capture = await monterScan();
    await lireCode(capture, `${ORIGINE}/quiz/code/AB12CD`);
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(expect.stringContaining('/api/auth/passerelle'), expect.any(Object));
    expect(mockRouter.back).toHaveBeenCalled();
  });

  test('partie de quiz de mes séances : elle s’ouvre avec la barre du renouveau', async () => {
    chargerConfigQuiz.mockResolvedValue({ actif: true, url: ORIGINE_QUIZ });
    const url = `${ORIGINE_QUIZ}/play?pin=482913&name=Essai&hid=1.abc`;
    chargerPartiesQuiz.mockResolvedValue([{ id: 9, titre: 'Essai', url }]);
    const capture = await monterScan();
    await lireCode(capture, `${ORIGINE_QUIZ}/play?pin=482913`);
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(url, {
      toolbarColor: THEMES.sombre.fondSombre,
      controlsColor: THEMES.sombre.surFondSombre,
      dismissButtonStyle: 'close',
    });
    expect(mockRouter.back).toHaveBeenCalled();
  });

  test('partie de quiz d’une autre séance : rien ne s’ouvre, le résultat le dit', async () => {
    chargerConfigQuiz.mockResolvedValue({ actif: true, url: ORIGINE_QUIZ });
    chargerPartiesQuiz.mockResolvedValue([]);
    const capture = await monterScan();
    await lireCode(capture, `${ORIGINE_QUIZ}/play?pin=482913`);
    expect(capture.courant.resultat).toEqual({ ok: false, texte: 'renouveau:scan.partieAbsente' });
    expect(WebBrowser.openBrowserAsync).not.toHaveBeenCalled();
  });

  test('service de quiz éteint : un QR de partie n’est pas pris pour un code d’appel', async () => {
    const capture = await monterScan();
    await lireCode(capture, `${ORIGINE_QUIZ}/play?pin=482913`);
    expect(capture.courant.resultat).toEqual({ ok: false, texte: 'app.jeux.quizFerme' });
    expect(planner).not.toHaveBeenCalled();
  });
});

describe('l’écran rendu', () => {
  test('attente de la permission : le viseur et le mot du chargement, rien d’autre', () => {
    const rendu = monter(Scan, { permission: null });
    expect({ viseur: nombre(rendu, Viseur), permission: nombre(rendu, DemandePermission), resultat: nombre(rendu, ResultatScan) }).toEqual({ viseur: 1, permission: 0, resultat: 0 });
    expect(textes(rendu)).toContain('renouveau:commun.chargement');
  });

  test('permission à demander, puis permission refusée', () => {
    const demande = monter(Scan, { permission: { granted: false, canAskAgain: true } });
    expect(textes(demande)).toContain('renouveau:scan.autoriser');
    expect(textes(demande)).not.toContain('renouveau:scan.refuse');
    const refusee = monter(Scan, { permission: { granted: false, canAskAgain: false } });
    expect(textes(refusee)).toContain('renouveau:scan.reglages');
    expect(textes(refusee)).toContain('renouveau:scan.refuse');
  });

  test('lecture : le viseur et la consigne, posés sur la caméra', () => {
    const rendu = monter(Scan, { permission: { granted: true, canAskAgain: true }, camera: <Text>camera</Text> });
    expect(nombre(rendu, Viseur)).toBe(1);
    expect(textes(rendu)).toContain('renouveau:scan.consigne');
    expect(textes(rendu)).toContain('camera');
  });

  test('résultat : la fiche de résultat et son action, sans viseur', () => {
    const rendu = monter(Scan, { permission: { granted: true, canAskAgain: true }, resultat: { ok: true, texte: 'renouveau:scan.ok', detail: ['Mathématiques'] } });
    expect({ viseur: nombre(rendu, Viseur), resultat: nombre(rendu, ResultatScan) }).toEqual({ viseur: 0, resultat: 1 });
    expect(textes(rendu)).toContain('renouveau:commun.fermer');
    expect(textes(rendu)).not.toContain('renouveau:scan.recommencer');
  });

  test('hors connexion : l’icône du réseau, jamais celle du refus', () => {
    const rendu = monter(ResultatScan, { resultat: { ok: false, horsLigne: true, texte: 'renouveau:scan.horsLigne' } });
    expect({ reseau: nombre(rendu, SansReseau), alerte: nombre(rendu, Alerte) }).toEqual({ reseau: 1, alerte: 0 });
    expect(textes(rendu)).toContain('renouveau:scan.recommencer');
  });

  test('la galerie montre le viseur et les états, sans caméra', () => {
    let rendu;
    act(() => { rendu = create(<ApercuScan />); });
    expect({ viseur: nombre(rendu, Viseur), permission: nombre(rendu, DemandePermission), resultat: nombre(rendu, ResultatScan) }).toEqual({ viseur: 2, permission: 2, resultat: 4 });
    expect(lire('src', 'renouveau', 'ApercuScan.jsx')).not.toMatch(/expo-camera|CameraView/);
  });
});

describe('le fond sombre de la caméra', () => {
  test('le thème imposé est le sombre, et le mode lu est « impose »', () => {
    let lu;
    function Essai() {
      lu = { theme: useTheme(), mode: useMode() };
      return null;
    }
    act(() => { create(<ThemeImpose><Essai /></ThemeImpose>); });
    expect({ id: lu.theme.id, mode: lu.mode }).toEqual({ id: 'sombre', mode: 'impose' });
  });

  test('chaque couple du thème sombre atteint son seuil sur ce fond', () => {
    const t = THEMES.sombre;
    const paires = [
      ['texte sur fond sombre', t.surFondSombre, t.fondSombre, 4.5],
      ['lettre douce sur fond sombre', t.lettreDouce, t.fondSombre, 4.5],
      ['texte sur action', t.surAction, t.action, 4.5],
      ['bord sur fond sombre', t.bord, t.fondSombre, 3],
      ['état confirmé sur fond sombre', couleursStatut(t, 'confirme').texte, t.fondSombre, 4.5],
      ['état annulé sur fond sombre', couleursStatut(t, 'annule').texte, t.fondSombre, 4.5],
    ];
    for (const [nom, texte, fond, seuil] of paires) {
      expect({ nom, seuil, atteint: contraste(texte, fond) >= seuil }).toEqual({ nom, seuil, atteint: true });
    }
  });

  test('le thème clair échoue sur ce fond : c’est pourquoi le sombre est imposé', () => {
    expect(contraste(THEMES.clair.action, THEMES.clair.fondSombre)).toBeLessThan(3);
    expect(contraste(couleursStatut(THEMES.clair, 'annule').texte, THEMES.clair.fondSombre)).toBeLessThan(4.5);
  });
});
