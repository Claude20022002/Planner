// Rôle : coque et mouvement (audit MOB-15, lot 8) : durées de la charte, feuille qui se ferme au glissé et par un bouton écrit, un seul bouton de retour, titres.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { doublerEcrans, parEtiquette, parRole, texteEcrit, bouton } from '../aides-test/ecrans';

jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null }));
jest.mock('../src/ui/BadgeEcole', () => () => null);
const { act, monter } = doublerEcrans(jest, {});
const { Text } = require('react-native');
const { doitFermer, dureeDescente, suivreDoigt } = require('../src/verre/glisser');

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

test('le lâcher : assez loin ou assez vite, et sans être remonté', () => {
  expect(doitFermer({ dy: 120, vy: 0.1 })).toBe(true);
  expect(doitFermer({ dy: 30, vy: 1.2 })).toBe(true);
  expect(doitFermer({ dy: 30, vy: 0.1 })).toBe(false);
  // Le doigt est remonté avant de lâcher : on garde la feuille
  expect(doitFermer({ dy: 120, vy: -0.4 })).toBe(false);
});

test('la feuille suit le doigt depuis zéro, une fois le contenu en haut', () => {
  // Contenu descendu : la feuille attend, et le point de départ suit le doigt
  expect(suivreDoigt({ doigt: 50, depart: 8, defile: 120 })).toEqual({ y: 0, depart: 50 });
  expect(suivreDoigt({ doigt: 80, depart: 50, defile: 0 })).toEqual({ y: 30, depart: 50 });
  // Le doigt remonte plus haut que son départ : elle reste à sa place, et repartira de là
  expect(suivreDoigt({ doigt: 20, depart: 50, defile: 0 })).toEqual({ y: 0, depart: 20 });
});

test('la descente dure selon le chemin et la vitesse du doigt, dans les durées de la charte', () => {
  expect(dureeDescente(500)).toBe(320);
  expect(dureeDescente(500, 0.2)).toBe(320);
  expect(dureeDescente(300, 5)).toBeCloseTo((1 / 0.22) * 60, 0);
  expect(dureeDescente(300, 20)).toBe(200);
  expect(dureeDescente(0)).toBe(0);
});

describe('feuille', () => {
  const Feuille = require('../src/verre/Feuille').default;
  const { usePanGesture, useNativeGesture } = require('react-native-gesture-handler');
  /** Les deux gestes du dernier rendu : toute la feuille, puis son en-tête */
  const derniersGestes = () => usePanGesture.mock.calls.slice(-2).map(([g]) => g);
  const ouvrir = async (props) => {
    const fermer = jest.fn();
    const rendu = await monter(Feuille, { fermer, children: <Text>Contenu</Text>, ...props });
    const [geste, entete] = derniersGestes();
    return { rendu, fermer, geste, entete };
  };
  const hauteurs = (rendu, h) => act(async () => { rendu.root.findAll((n) => typeof n.type === 'string' && n.props.onLayout && [n.props.style].flat(3).some((s) => s?.overflow === 'hidden'))[0].props.onLayout({ nativeEvent: { layout: { height: h } } }); });

  test('avec un titre : « Fermer » est écrit à côté, une seule fois pour le lecteur d’écran', async () => {
    const { rendu, fermer } = await ouvrir({ titre: 'Filtres' });
    expect(texteEcrit(rendu)).toContain('Filtres Fermer');
    expect(parRole(rendu, 'header').length).toBeGreaterThan(0);
    expect(parEtiquette(rendu, 'Fermer').filter((n) => n.props.accessibilityRole === 'button')).toHaveLength(1);
    await act(async () => bouton(rendu, 'Fermer').props.onPress());
    expect(fermer).toHaveBeenCalledTimes(1);
  });

  // Essai iPhone du 27 déc. : le menu des applications ne se fermait que par sa petite poignée
  test('toute la feuille se glisse, avec son contenu ; une feuille avec saisie, par son en-tête seulement', async () => {
    const Defilement = require('../src/verre/Defilement').default;
    const { ScrollView, View } = require('react-native');
    const contenu = <Defilement><View /></Defilement>;
    const { rendu, geste, entete } = await ouvrir({ titre: 'Applications', children: contenu });
    expect([geste.enabled, entete.enabled]).toEqual([true, undefined]);
    // Le défilement et le glissé lisent le même doigt, et rien ne s'étire
    expect(useNativeGesture.mock.calls.at(-1)[0].simultaneousWith).toEqual(expect.objectContaining({ enabled: true }));
    const defile = () => rendu.root.findByType(ScrollView).props;
    const mesurer = (cadre, hauteur) => act(async () => {
      defile().onLayout({ nativeEvent: { layout: { height: cadre } } });
      defile().onContentSizeChange(300, hauteur);
    });
    await mesurer(500, 520);
    expect([defile().scrollEnabled, defile().bounces]).toEqual([true, false]);
    await mesurer(500, 400);
    expect(defile().scrollEnabled).toBe(false);

    useNativeGesture.mockClear();
    const saisie = await ouvrir({ titre: 'Motif', clavier: true, children: contenu });
    expect([saisie.geste.enabled, saisie.entete.enabled]).toEqual([false, undefined]);
    expect(useNativeGesture).not.toHaveBeenCalled();
  });

  test('une feuille qui défile passe par Defilement, sinon elle ne pourrait plus remonter', () => {
    const fautives = sources.filter((f) => !f.startsWith('verre') && /<Feuille\b/.test(lire(f)) && /<(ScrollView|FlatList|SectionList)\b/.test(lire(f)));
    expect(fautives).toEqual([]);
  });

  describe('au doigt', () => {
    const Reanimated = require('react-native-reanimated');
    const original = { ...Reanimated };
    // Des valeurs qui changent vraiment, et une animation qui dit sa durée
    let durees;
    beforeEach(() => {
      jest.useFakeTimers();
      durees = [];
      const { useState } = React;
      Reanimated.useSharedValue = (v) => useState(() => { let x = v; return { get: () => x, set: (n) => { x = n; } }; })[0];
      Reanimated.withTiming.mockImplementation((v, o) => { durees.push(o.duration); return v; });
      Reanimated.useReducedMotion = () => false;
    });
    afterEach(() => {
      jest.useRealTimers();
      Object.assign(Reanimated, original);
      Reanimated.withTiming.mockImplementation((v) => v);
    });
    const attendre = (ms) => act(async () => { jest.advanceTimersByTime(ms); });
    const glisser = (geste, dy, vitesse = 0) => act(async () => {
      geste.onActivate({ translationY: 8 });
      geste.onUpdate({ translationY: 8 + dy });
      geste.onDeactivate({ translationY: 8 + dy, velocityY: vitesse * 1000, canceled: false });
    });
    const redessiner = (rendu, props) => act(async () => rendu.update(React.createElement(Feuille, { titre: 'Filtres', ...props })));

    test('un grand glissé ferme après la descente, un petit remonte', async () => {
      const { rendu, fermer, geste } = await ouvrir({ titre: 'Filtres' });
      await hauteurs(rendu, 400);
      await glisser(geste, 20, 0.1);
      await attendre(1000);
      expect(fermer).not.toHaveBeenCalled();
      expect(durees.at(-1)).toBe(200);
      await glisser(geste, 200, 0.2);
      expect(durees.at(-1)).toBe(320);
      expect(fermer).not.toHaveBeenCalled();
      await attendre(320);
      expect(fermer).toHaveBeenCalledTimes(1);
    });

    test('« Fermer » descend aussi, et ne ferme qu’une fois même touché deux fois', async () => {
      const { rendu, fermer } = await ouvrir({ titre: 'Filtres' });
      await act(async () => bouton(rendu, 'Fermer').props.onPress());
      await act(async () => bouton(rendu, 'Fermer').props.onPress());
      expect(fermer).not.toHaveBeenCalled();
      await attendre(1000);
      expect(fermer).toHaveBeenCalledTimes(1);
    });

    test('la dernière fonction reçue ferme ; rouverte ou retirée, l’ancienne fermeture ne part plus', async () => {
      const [premiere, seconde] = [jest.fn(), jest.fn()];
      const { rendu, geste } = await ouvrir({ titre: 'Filtres', fermer: premiere });
      await glisser(geste, 200);
      await redessiner(rendu, { fermer: seconde });
      await attendre(320);
      expect([premiere.mock.calls.length, seconde.mock.calls.length]).toEqual([0, 1]);

      await glisser(derniersGestes()[0], 200);
      await redessiner(rendu, { fermer: seconde, visible: false });
      await redessiner(rendu, { fermer: seconde, visible: true });
      await attendre(1000);
      expect(seconde).toHaveBeenCalledTimes(1);

      await glisser(derniersGestes()[0], 200);
      await act(async () => rendu.update(null));
      await attendre(1000);
      expect(seconde).toHaveBeenCalledTimes(1);
    });

    test('si le parent la garde ouverte, elle remonte au lieu de bloquer l’écran', async () => {
      const { geste } = await ouvrir({ titre: 'Filtres' });
      await glisser(geste, 200);
      const avant = durees.length;
      await attendre(1000);
      expect(durees.slice(avant)).toEqual([200]);
    });

    test('« douce » : fermée par le parent, elle descend, sans se laisser toucher ; sinon elle part tout de suite', async () => {
      const { Modal } = require('react-native');
      const montee = (rendu) => rendu.root.findByType(Modal).props.visible;
      const { rendu, fermer } = await ouvrir({ titre: 'Filtres', douce: true });
      await redessiner(rendu, { fermer, douce: true, visible: false });
      expect(montee(rendu)).toBe(true);
      expect(rendu.root.findAll((n) => n.props.pointerEvents === 'none').length).toBeGreaterThan(0);
      await attendre(320);
      expect(montee(rendu)).toBe(false);
      const autre = await ouvrir({ titre: 'Filtres' });
      await redessiner(autre.rendu, { fermer, visible: false });
      expect(montee(autre.rendu)).toBe(false);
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
