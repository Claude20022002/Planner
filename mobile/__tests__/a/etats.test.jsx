/**
 * Rendu des composants de la version A (plan mob-version-a.md, § 8) : chaque cas de la carte du
 * moment, le fil du jour et ses états (RI-27) s'affichent sans texte en dur ni clé manquante
 * (RI-28) ; le français et l'anglais ont les mêmes clés.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
// Le module de test de Reanimated 4.7 (SDK 58) ne se charge plus sous Jest : on simule les seules
// fonctions dont A se sert, sans mouvement (la valeur finale est posée tout de suite)
jest.mock('react-native-reanimated', () => {
  const { View, Text } = require('react-native');
  const animer = (composant) => composant;
  return {
    __esModule: true,
    default: { View, Text, createAnimatedComponent: animer },
    Easing: { bezier: () => (t) => t },
    FadeIn: { duration: () => undefined },
    useReducedMotion: () => false,
    useSharedValue: (valeur) => ({ value: valeur }),
    useAnimatedStyle: (calcul) => calcul(),
    withTiming: (valeur) => valeur,
  };
});

import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { act, create } from 'react-test-renderer';
import i18n from '../../src/i18n';
import { en, fr } from '../../src/a/textes';
import CarteMoment from '../../src/a/CarteMoment';
import FilJour from '../../src/a/FilJour';
import BandeJours from '../../src/a/BandeJours';
import { anciennete, Echec, Fraicheur, Squelette } from '../../src/a/Etats';
import { TAILLES } from '../../src/a/style';
import { ThemeProvider } from '../../src/theme';

global.IS_REACT_ACT_ENVIRONMENT = true;

const seance = (id, date, debut, fin, autres = {}) => {
  const [a, m, j] = date.split('-').map(Number);
  const heure = (h) => new Date(a, m - 1, j, ...h.split(':').map(Number));
  return { id, date, start: heure(debut), end: heure(fin), startLabel: debut, endLabel: fin, status: 'planifie', course: `Cours ${id}`, room: 'B12', teacher: 'Enseignant fictif', ...autres };
};

const rendre = (element) => {
  let racine;
  act(() => {
    racine = create(<ThemeProvider preferenceInitiale={{ mode: 'clair' }}>{element}</ThemeProvider>);
  });
  return racine;
};

// Tout le texte affiché, et les libellés lus par le lecteur d'écran
const textes = (racine) => racine.root.findAllByType(Text).map((n) => [].concat(n.props.children).filter((x) => typeof x === 'string' || typeof x === 'number').join(''));
const libelles = (racine) => racine.root.findAll((n) => typeof n.props.accessibilityLabel === 'string').map((n) => n.props.accessibilityLabel);

const cles = (objet, prefixe = '') => Object.entries(objet).flatMap(([k, v]) => (typeof v === 'object' ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`])).sort();

const ACTIONS = { scanner: jest.fn(), seance: jest.fn(), devoir: jest.fn(), nouveautes: jest.fn(), jour: jest.fn() };
const COURS = seance(1, '2026-12-10', '11:00', '12:30');
const MOMENTS = {
  enCours: { type: 'enCours', seance: COURS, reste: 18, progression: 0.4 },
  prochainProche: { type: 'prochain', seance: COURS, minutes: 12, proche: true },
  prochainLoin: { type: 'prochain', seance: COURS, minutes: 240, proche: false },
  devoir: { type: 'devoir', devoir: { id: 7, titre: 'Rapport fictif' }, heures: 1 },
  nouveautes: { type: 'nouveautes', nombre: 3, derniere: { titre: 'Annonce fictive' } },
  prochainJour: { type: 'prochainJour', seance: COURS, date: '2026-12-11', demain: true, coursAujourdhui: true },
  prochainJourLoin: { type: 'prochainJour', seance: COURS, date: '2026-12-14', demain: false, coursAujourdhui: false },
  rien: { type: 'rien' },
};

describe('Composants de la version A', () => {
  afterEach(() => act(() => i18n.changeLanguage('fr')));

  test('le français et l’anglais ont les mêmes clés', () => {
    expect(cles(en)).toEqual(cles(fr));
  });

  test.each(['fr', 'en'])('chaque cas de la carte du moment s’affiche sans clé manquante (%s)', async (langue) => {
    await act(() => i18n.changeLanguage(langue));
    for (const moment of Object.values(MOMENTS)) {
      const racine = rendre(<CarteMoment moment={moment} actions={ACTIONS} />);
      const lus = [...textes(racine), ...libelles(racine)];
      expect(lus.length).toBeGreaterThan(1);
      expect(lus.filter((x) => /(^|\s)a\.[a-zA-Z]/.test(x))).toEqual([]);
    }
  });

  test('un cours en cours propose « Scanner la présence » ; le grand chiffre se lit en phrase', () => {
    const enCours = rendre(<CarteMoment moment={MOMENTS.enCours} actions={ACTIONS} />);
    expect(libelles(enCours)).toContain('Scanner la présence');
    const proche = rendre(<CarteMoment moment={MOMENTS.prochainProche} actions={ACTIONS} />);
    expect(libelles(proche)).toContain('dans 12 minutes');
    const devoir = rendre(<CarteMoment moment={MOMENTS.devoir} actions={ACTIONS} />);
    expect(libelles(devoir)).toContain('dans 1 heure');
  });

  test('fil du jour : une séance changée porte son mot, une séance passée « terminé », un jour vide son action', () => {
    const maintenant = new Date(2026, 11, 10, 12, 0);
    const seances = [seance(1, '2026-12-10', '08:30', '10:00'), seance(2, '2026-12-10', '14:00', '15:00', { status: 'annule' }), seance(3, '2026-12-11', '09:00', '10:00')];
    const fil = textes(rendre(<FilJour date="2026-12-10" seances={seances} maintenant={maintenant} />));
    expect(fil).toEqual(expect.arrayContaining(['Cours 1', 'terminé', 'Cours 2', 'annulé']));
    expect(fil).not.toContain('Cours 3');

    // Déplacée et passée : les deux mots, pas seulement « déplacé » (rendu du 10 déc.)
    const deplacee = textes(rendre(<FilJour date="2026-12-10" seances={[seance(4, '2026-12-10', '09:00', '10:00', { status: 'reporte' })]} maintenant={maintenant} />));
    expect(deplacee).toEqual(expect.arrayContaining(['déplacé', 'terminé']));

    // Chaque changement a son icône, à côté de son mot (RI-20) ; une séance sans changement n'en a pas
    const icones = (s) =>
      rendre(<FilJour date="2026-12-10" seances={[s]} maintenant={maintenant} />)
        .root.findAll((n) => typeof n.type !== 'string' && /^Calendar/.test(n.type.displayName ?? ''))
        .map((n) => n.type.displayName);
    expect(icones(seance(5, '2026-12-10', '16:00', '17:00', { status: 'reporte' }))).toEqual(['CalendarClock']);
    expect(icones(seance(6, '2026-12-10', '16:00', '17:00', { status: 'annule' }))).toEqual(['CalendarX']);
    expect(icones(seance(7, '2026-12-10', '16:00', '17:00', { status: 'a_reprogrammer' }))).toEqual(['CalendarSync']);
    expect(icones(seance(8, '2026-12-10', '16:00', '17:00'))).toEqual([]);

    const vide = rendre(<FilJour date="2026-12-12" seances={seances} maintenant={maintenant} onJourSuivant={() => {}} />);
    expect(textes(vide)).toEqual(expect.arrayContaining(['Aucun cours ce jour-là.', 'Voir le jour suivant']));
  });

  test('bande des jours : sept jours, le jour affiché sélectionné, aujourd’hui nommé', () => {
    const racine = rendre(<BandeJours choisi="2026-12-11" aujourdhui="2026-12-10" onChoisir={() => {}} onSemaine={() => {}} />);
    const jours = racine.root.findAll((n) => n.props.accessibilityState && 'selected' in n.props.accessibilityState && typeof n.props.accessibilityLabel === 'string' && n.props.onPressIn);
    expect(jours).toHaveLength(7);
    expect(jours.filter((j) => j.props.accessibilityState.selected).map((j) => j.props.accessibilityLabel)).toEqual(['vendredi 11 décembre']);
    expect(jours.map((j) => j.props.accessibilityLabel)).toContain('jeudi 10 décembre, aujourd’hui');

    // « ‹ Semaine précédente » et « Semaine suivante › » : la flèche suit le sens de lecture
    const suivante = racine.root.find((n) => n.props.accessibilityLabel === 'Semaine suivante' && n.props.onPressIn);
    const ordre = suivante.findAll((n) => n.type === Text || n.type.displayName === 'ChevronRight').map((n) => (n.type === Text ? 'texte' : 'fleche'));
    expect(ordre).toEqual(['texte', 'fleche']);

    // En petit texte, pour tenir sur une ligne à 411 dp (rendu du 10 déc., choix de Whissy)
    const libelleSuivante = suivante.findByType(Text);
    expect(StyleSheet.flatten(libelleSuivante.props.style).fontSize).toBe(TAILLES.petit);
  });

  test('bande des jours : dates de la semaine, « Aujourd’hui » hors du jour même, jours avec et sans cours (A11 à A13)', () => {
    const avecCours = new Set(['2026-12-10', '2026-12-11']);
    const ailleurs = rendre(<BandeJours choisi="2026-12-11" aujourdhui="2026-12-10" joursAvecCours={avecCours} onChoisir={() => {}} onSemaine={() => {}} />);
    expect(textes(ailleurs).some((x) => /^7\s?–\s?13 décembre$/.test(x))).toBe(true);
    expect(textes(ailleurs)).toContain('Aujourd’hui');
    const lus = libelles(ailleurs);
    expect(lus).toContain('vendredi 11 décembre, des cours');
    expect(lus).toContain('samedi 12 décembre, aucun cours');

    // Sur le jour même, pas de bouton « Aujourd’hui » ; semaine pas encore lue : ni « des cours » ni « aucun cours »
    const memeJour = rendre(<BandeJours choisi="2026-12-10" aujourdhui="2026-12-10" onChoisir={() => {}} onSemaine={() => {}} />);
    expect(textes(memeJour)).not.toContain('Aujourd’hui');
    expect(libelles(memeJour)).toContain('samedi 12 décembre');
  });

  test('chargement, échec et fraîcheur sont distincts', () => {
    const chargement = rendre(<Squelette />);
    expect(libelles(chargement)).toContain('Chargement');
    const echec = rendre(<Echec reessayer={() => {}} />);
    expect(textes(echec)).toEqual(expect.arrayContaining(['Réessayer']));
    const ilYaDeux = new Date(Date.now() - 2 * 60 * 1000 - 5000).toISOString();
    const copie = textes(rendre(<Fraicheur le={ilYaDeux} horsLigne />))[0];
    expect(copie).toBe('Gardé sur ce téléphone, mis à jour il y a 2 min');
  });

  test('la mise à jour se dit en durée, pas en heure (A15 : l’heure de l’école et celle du téléphone peuvent différer)', () => {
    const le = '2026-12-10T08:02:00Z';
    const apres = (minutes) => new Date(Date.parse(le) + minutes * 60 * 1000);
    expect(anciennete(le, apres(0.5))).toEqual({ unite: 'instant', nombre: 0 });
    expect(anciennete(le, apres(2))).toEqual({ unite: 'minutes', nombre: 2 });
    expect(anciennete(le, apres(59))).toEqual({ unite: 'minutes', nombre: 59 });
    expect(anciennete(le, apres(125))).toEqual({ unite: 'heures', nombre: 2 });
    expect(anciennete(le, apres(3 * 24 * 60))).toEqual({ unite: 'jours', nombre: 3 });
    // Une horloge du téléphone en retard ne donne jamais une durée négative
    expect(anciennete(le, apres(-10))).toEqual({ unite: 'instant', nombre: 0 });
    expect(textes(rendre(<Fraicheur le={new Date().toISOString()} />))[0]).toBe('Mis à jour à l’instant');
  });
});
