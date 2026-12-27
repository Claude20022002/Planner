// Rôle : coque et mouvement (audit MOB-15, lot 8) : durées de la charte, feuille qui se ferme au glissé et par un bouton écrit, un seul bouton de retour, titres.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { doublerEcrans, parEtiquette, parRole, texteEcrit, bouton } from '../aides-test/ecrans';

jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null }));
jest.mock('../src/ui/BadgeEcole', () => () => null);
const { act, monter } = doublerEcrans(jest, {});
const { PanResponder, Text } = require('react-native');
const { commence, doitFermer } = require('../src/verre/glisser');

const SRC = path.join(__dirname, '..', 'src');
const sources = fs.readdirSync(SRC, { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f));
const lire = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');

test('les durées viennent de la charte', () => {
  const d = require('../src/ui/mouvement');
  expect([d.DUREE_RAPIDE_MS, d.DUREE_MS, d.DUREE_LENTE_MS]).toEqual([120, 200, 320]);
  expect(d.COURBE).toHaveLength(4);
  const { REBOND } = require('../src/navigation/barre');
  expect([REBOND.dureeEnfonce, REBOND.dureeMontee]).toEqual([120, 120]);
  const cascade = require('../src/ui/cascade');
  expect(cascade.DUREE_APPARITION_MS).toBe(120);
  expect(cascade.dureeTotaleCascade()).toBeLessThanOrEqual(d.DUREE_LENTE_MS);
  // Une durée écrite à la main ne revient pas ; l'ouverture animée a son exception (chef, 9 déc.)
  expect(sources.filter((f) => !f.startsWith('intro') && /duration: ?\d/.test(lire(f)))).toEqual([]);
});

test('le glissé : vers le bas seulement, assez loin ou assez vite', () => {
  expect(commence({ dx: 0, dy: 20 })).toBe(true);
  expect(commence({ dx: 30, dy: 20 })).toBe(false);
  expect(commence({ dx: 0, dy: -20 })).toBe(false);
  expect(doitFermer({ dy: 120, vy: 0.1 })).toBe(true);
  expect(doitFermer({ dy: 30, vy: 1.2 })).toBe(true);
  expect(doitFermer({ dy: 30, vy: 0.1 })).toBe(false);
  // Le doigt est remonté avant de lâcher : on garde la feuille
  expect(doitFermer({ dy: 120, vy: -0.4 })).toBe(false);
});

describe('feuille', () => {
  const Feuille = require('../src/verre/Feuille').default;
  const ouvrir = async (props) => {
    const espion = jest.spyOn(PanResponder, 'create');
    const fermer = jest.fn();
    const rendu = await monter(Feuille, { fermer, children: <Text>Contenu</Text>, ...props });
    const gestes = espion.mock.calls.at(-1)[0];
    espion.mockRestore();
    return { rendu, fermer, gestes };
  };

  test('avec un titre : « Fermer » est écrit à côté, une seule fois pour le lecteur d’écran', async () => {
    const { rendu, fermer } = await ouvrir({ titre: 'Filtres' });
    expect(texteEcrit(rendu)).toContain('Filtres Fermer');
    expect(parRole(rendu, 'header').length).toBeGreaterThan(0);
    expect(parEtiquette(rendu, 'Fermer').filter((n) => n.props.accessibilityRole === 'button')).toHaveLength(1);
    await act(async () => bouton(rendu, 'Fermer').props.onPress());
    expect(fermer).toHaveBeenCalledTimes(1);
  });

  // Essai iPhone du 27 déc. : le menu des applications ne se fermait que par sa petite poignée
  test('toute la feuille se glisse, sauf un contenu descendu et une feuille avec saisie', async () => {
    const Defilement = require('../src/verre/Defilement').default;
    const { Platform, ScrollView, View } = require('react-native');
    const systeme = Platform.OS;
    const bas = { dx: 0, dy: 30 };
    const monterListe = async (os) => {
      Platform.OS = os;
      const espion = jest.spyOn(PanResponder, 'create');
      const fermer = jest.fn();
      const rendu = await monter(Feuille, { titre: 'Applications', fermer, children: <Defilement><View /></Defilement> });
      const [contenu, entete] = espion.mock.calls.slice(-2).map(([g]) => () => g.onMoveShouldSetPanResponder(null, bas));
      espion.mockRestore();
      const defile = () => rendu.root.findByType(ScrollView).props;
      const mesurer = (cadre, hauteur) => act(async () => {
        defile().onLayout({ nativeEvent: { layout: { height: cadre } } });
        defile().onContentSizeChange(300, hauteur);
      });
      const lacher = (y, vitesse = 0) => act(async () => defile().onScrollEndDrag({ nativeEvent: { contentOffset: { y }, velocity: { y: vitesse } } }));
      const defilerA = (y) => act(async () => defile().onScroll({ nativeEvent: { contentOffset: { y } } }));
      return { rendu, fermer, contenu, entete, defile, mesurer, lacher, defilerA };
    };

    // iPhone, contenu trop long : le défilement natif garde le geste, son étirement au lâcher ferme
    const iphone = await monterListe('ios');
    await iphone.mesurer(500, 520);
    expect([iphone.defile().scrollEnabled, iphone.defile().bounces, iphone.contenu(), iphone.entete()]).toEqual([true, true, false, true]);
    await iphone.lacher(120, 2);
    await iphone.lacher(-12);
    expect(iphone.fermer).not.toHaveBeenCalled();
    await iphone.lacher(-60);
    expect(iphone.fermer).toHaveBeenCalledTimes(1);
    await iphone.lacher(-12, -1.2);
    expect(iphone.fermer).toHaveBeenCalledTimes(2);
    // Un contenu qui tient dans la feuille ne prend pas le geste
    await iphone.mesurer(500, 400);
    expect([iphone.defile().scrollEnabled, iphone.contenu()]).toEqual([false, true]);

    const android = await monterListe('android');
    await android.mesurer(500, 900);
    expect(android.contenu()).toBe(true);
    await android.defilerA(120);
    expect([android.contenu(), android.entete()]).toEqual([false, true]);
    await android.defilerA(0);
    expect(android.contenu()).toBe(true);
    Platform.OS = systeme;
    const { rendu } = iphone;

    const poseurs = (r) => r.root.findAll((n) => typeof n.type === 'string' && n.props.onMoveShouldSetResponder).length;
    expect(poseurs(rendu)).toBe(2);
    expect(poseurs((await ouvrir({ titre: 'Motif', clavier: true })).rendu)).toBe(1);
  });

  test('une feuille qui défile passe par Defilement, sinon elle ne pourrait plus remonter', () => {
    const fautives = sources.filter((f) => !f.startsWith('verre') && /<Feuille\b/.test(lire(f)) && /<(ScrollView|FlatList|SectionList)\b/.test(lire(f)));
    expect(fautives).toEqual([]);
  });

  test('un grand glissé ferme, un petit non', async () => {
    const { fermer, gestes } = await ouvrir({ titre: 'Filtres' });
    await act(async () => gestes.onPanResponderRelease(null, { dx: 0, dy: 20, vy: 0.1 }));
    expect(fermer).not.toHaveBeenCalled();
    await act(async () => gestes.onPanResponderRelease(null, { dx: 0, dy: 200, vy: 0.2 }));
    expect(fermer).toHaveBeenCalledTimes(1);
  });

  describe('avec mouvement (relecture du 12 déc.)', () => {
    const Reanimated = require('react-native-reanimated');
    const { DUREE_MS } = require('../src/ui/mouvement');
    const GRAND_GLISSE = { dx: 0, dy: 200, vy: 0.2 };
    const original = Reanimated.useReducedMotion;
    beforeEach(() => {
      jest.useFakeTimers();
      Reanimated.useReducedMotion = () => false;
    });
    afterEach(() => {
      jest.useRealTimers();
      Reanimated.useReducedMotion = original;
    });
    const redessiner = (rendu, props) => act(async () => rendu.update(React.createElement(Feuille, { titre: 'Filtres', ...props })));
    const attendre = () => act(() => { jest.advanceTimersByTime(DUREE_MS * 3); });

    test('un parent redessiné pendant le glissé ne refait pas les gestes ; la dernière fonction reçue ferme', async () => {
      const espion = jest.spyOn(PanResponder, 'create');
      const [premiere, seconde] = [jest.fn(), jest.fn()];
      const rendu = await monter(Feuille, { titre: 'Filtres', fermer: premiere });
      const appels = espion.mock.calls.length;
      const gestes = espion.mock.calls.at(-1)[0];
      await redessiner(rendu, { fermer: seconde });
      expect(espion).toHaveBeenCalledTimes(appels);
      espion.mockRestore();
      await act(async () => gestes.onPanResponderRelease(null, GRAND_GLISSE));
      expect(seconde).not.toHaveBeenCalled();
      attendre();
      expect(premiere).not.toHaveBeenCalled();
      expect(seconde).toHaveBeenCalledTimes(1);
    });

    test('fermée pendant la descente : une seule fois ; rouverte ou retirée : l’ancienne fermeture ne part plus', async () => {
      const { rendu, fermer, gestes } = await ouvrir({ titre: 'Filtres' });
      await act(async () => gestes.onPanResponderRelease(null, GRAND_GLISSE));
      await act(async () => bouton(rendu, 'Fermer').props.onPress());
      attendre();
      expect(fermer).toHaveBeenCalledTimes(1);

      await act(async () => gestes.onPanResponderRelease(null, GRAND_GLISSE));
      await redessiner(rendu, { fermer, visible: false });
      await redessiner(rendu, { fermer, visible: true });
      attendre();
      expect(fermer).toHaveBeenCalledTimes(1);

      await act(async () => gestes.onPanResponderRelease(null, GRAND_GLISSE));
      await act(async () => rendu.update(null));
      attendre();
      expect(fermer).toHaveBeenCalledTimes(1);
    });
  });

  test('toute feuille a une sortie écrite : un titre avec « Fermer », ou « Plus tard »', () => {
    const feuilles = sources.filter((f) => f !== path.join('verre', 'Feuille.jsx')).filter((f) => /<Feuille\b/.test(lire(f)));
    expect(feuilles.length).toBeGreaterThan(4);
    for (const f of feuilles) expect(/<Feuille[^>]*\btitre=/.test(lire(f)) || /plusTard/.test(lire(f)) ? null : f).toBeNull();
  });
});

test('un titre d’écran racine tient sur deux lignes, celui d’un détail sur une', async () => {
  const Ecran = require('../src/board/Ecran').default;
  const lignes = async (props) => parRole(await monter(Ecran, { titre: 'Titre fictif', ...props }), 'header')[0].props.numberOfLines;
  expect(await lignes({})).toBe(2);
  expect(await lignes({ espaces: false })).toBe(1);
});

test('un seul bouton de retour, une seule flèche, dans tous les écrans', () => {
  // Les deux anciens écrans d'absences gardent leur style d'origine (VSC-03a, remplacés par etudes/)
  const ecrans = sources.filter((f) => f.startsWith('app') && !f.startsWith(path.join('app', 'absences')));
  expect(ecrans.filter((f) => /couleurs\.surCadre|icone=\{Chevron/.test(lire(f)))).toEqual([]);
});

test('le titre ne se répète pas : « Séance » et « Document » en tête, le nom dans le contenu', () => {
  expect(lire(path.join('app', 'seance', '[id].jsx'))).toMatch(/titre=\{t\('app\.seance\.titre'\)\}/);
  expect(lire(path.join('app', 'apercu.jsx'))).toMatch(/titre=\{t\('app\.document\.titre'\)\}/);
});
