// Rôle : vérifier la période du bandeau, son rendu accessible, sa destination et le compteur de la cloche.
/* global afterEach, expect, jest, test */
import React from 'react';
import { Text, View } from 'react-native';
import { act, create } from 'react-test-renderer';
import { configurerHorloge, oublierHorloge } from '../../shared/dates.js';
import { changementsProches } from '../src/alertes/bandeau';
import { libelleCloche, nombreAlertesNonLues, resteNonLue } from '../src/alertes/liste';
import BandeauChangements from '../src/alertes/BandeauChangements';
import i18n from '../src/i18n';
import Icone from '../src/ui/Icone';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockOuvrir }) }));
jest.mock('lucide-react-native/icons/calendar-x', () => 'annulation');
jest.mock('lucide-react-native/icons/chevron-right', () => 'chevron');
jest.mock('lucide-react-native/icons/triangle-alert', () => 'avertissement');
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return function Appui({ children, ...props }) {
    return <Vue {...props}>{children}</Vue>;
  };
});

global.IS_REACT_ACT_ENVIRONMENT = true;

const mockOuvrir = jest.fn();
const maintenant = new Date(2026, 11, 13, 12);
const annulation = {
  id_notification: 1,
  titre: 'Séance annulée',
  message: 'Cours d’essai du 2026-12-13 est annulé.',
  lien: '/emploi-du-temps/etudiant',
  type_notification: 'warning',
  lue: false,
};
const salle = {
  id_notification: 2,
  titre: 'Changement de salle',
  message: 'TD d’essai du 2026-12-14 à 09:00 a lieu en salle Démo.',
  lien: '/emploi-du-temps/etudiant',
  lue: true,
};
const reportDemo = {
  id_notification: 3,
  titre: 'Séance reportée : Cours fictif',
  message: 'La séance est reportée à une date ultérieure.',
  lien: '/emploi-du-temps?date=2026-12-14',
  lue: false,
};

let rendu;
afterEach(async () => {
  if (rendu) {
    await act(async () => rendu.unmount());
    rendu = undefined;
  }
  oublierHorloge();
  jest.useRealTimers();
  mockOuvrir.mockClear();
  await i18n.changeLanguage('fr');
});

test('annulation aujourd’hui et changement de salle demain, avec ouverture du jour', () => {
  expect(changementsProches([annulation, salle], maintenant)).toEqual([
    { id: 1, type: 'annulation', jour: 'aujourdhui', detail: annulation.message, ecran: '/semaine?date=2026-12-13' },
    { id: 2, type: 'salle', jour: 'demain', detail: salle.message, ecran: '/semaine?date=2026-12-14' },
  ]);
});

test('report daté par son lien et nom du cours de démonstration', () => {
  expect(changementsProches([reportDemo], maintenant)).toEqual([
    { id: 3, type: 'report', jour: 'demain', detail: 'Cours fictif. ' + reportDemo.message, ecran: '/semaine?date=2026-12-14' },
  ]);
});

test('report hors des deux jours dont le créneau d’origine tombe aujourd’hui', () => {
  const report = {
    ...reportDemo,
    titre: 'Séance reportée',
    message: '« Cours d’essai » du dimanche 13 décembre 2026 est reportée au mercredi 16 décembre 2026 à 11:00.',
    lien: '/emploi-du-temps/etudiant?date=2026-12-16',
  };
  expect(changementsProches([report], maintenant)).toEqual([
    expect.objectContaining({ jour: 'aujourdhui', ecran: '/semaine?date=2026-12-16' }),
  ]);
});

test('report sans nouveau créneau, à la date d’origine écrite par le serveur', () => {
  const report = {
    ...reportDemo,
    titre: 'Séance reportée',
    message: '« Cours d’essai » du lundi 14 décembre 2026 est reportée à une date ultérieure.',
    lien: '/emploi-du-temps/etudiant',
  };
  expect(changementsProches([report], maintenant)).toEqual([
    expect.objectContaining({ jour: 'demain', ecran: '/semaine?date=2026-12-14' }),
  ]);
});

test('écarte hier, après-demain, les dates de réception et les avis sans lien de planning', () => {
  const alertes = [
    { ...salle, message: 'TD d’essai du 2026-12-12 à 09:00 a lieu en salle Démo.' },
    { ...reportDemo, lien: '/emploi-du-temps?date=2026-12-15' },
    { ...annulation, message: 'Une séance a été annulée.', date_envoi: '2026-12-13T10:00:00Z' },
    { ...annulation, lien: 'https://exemple.test/emploi-du-temps?date=2026-12-13' },
    { ...salle, titre: 'Publication de l’emploi du temps' },
    null,
  ];
  expect(changementsProches(alertes, maintenant)).toEqual([]);
  expect(changementsProches(undefined, maintenant)).toEqual([]);
});

test('utilise le jour de l’école et franchit le nouvel an pour demain', () => {
  jest.useFakeTimers({ now: new Date('2026-12-30T23:30:00Z') });
  configurerHorloge({ decalages: [{ depuis: '2026-12-01T00:00:00Z', minutes: 120 }] });
  expect(changementsProches([{ ...reportDemo, lien: '/emploi-du-temps?date=2027-01-01' }])).toEqual([
    expect.objectContaining({ jour: 'demain', ecran: '/semaine?date=2027-01-01' }),
  ]);
});

test('le nombre de la pastille et son étiquette comptent les alertes non lues de la cloche', () => {
  const luesEtNonLues = [annulation, salle, { lien: '/annonces/8', lue: false }, null];
  expect(nombreAlertesNonLues(luesEtNonLues)).toBe(2);
  expect(libelleCloche('fr', luesEtNonLues)).toBe('Alertes, 2 non lues');
  expect(libelleCloche('en', [annulation])).toBe('Alerts, 1 unread');
  expect(libelleCloche('fr', [salle])).toBe('Alertes');
  expect(nombreAlertesNonLues(null)).toBe(0);
  expect(resteNonLue([salle])).toBe(false);
});

test('la région polie reçoit les changements, avec texte, icône, couleur et ouverture', async () => {
  await act(async () => { rendu = create(<BandeauChangements alertes={[]} maintenant={maintenant} />); });
  const region = () => rendu.root.findAllByType(View).find((vue) => vue.props.accessibilityLiveRegion === 'polite');
  expect(region()).toBeDefined();
  expect(region().findAllByType(Text)).toEqual([]);
  await act(async () => rendu.update(<BandeauChangements alertes={[annulation, salle]} maintenant={maintenant} />));

  const boutons = region().findAllByType(View).filter((vue) => vue.props.accessibilityRole === 'button');
  expect(boutons.map(({ props }) => props.accessibilityLabel)).toEqual([
    'Séance annulée aujourd’hui. ' + annulation.message,
    'Changement de salle demain. ' + salle.message,
  ]);
  expect(boutons.map(({ props }) => props.style.minHeight)).toEqual([48, 48]);
  expect(boutons[0].props.className).toContain('border-annule');
  expect(boutons[1].props.className).toContain('border-reporte');
  expect(boutons.map((bouton) => bouton.findAllByType(Icone)[0].props.de)).toEqual(['annulation', 'avertissement']);
  boutons[1].props.onPress();
  expect(mockOuvrir).toHaveBeenCalledWith('/semaine?date=2026-12-14');
});

test('libellé et aide du bandeau en anglais', async () => {
  await i18n.changeLanguage('en');
  await act(async () => { rendu = create(<BandeauChangements alertes={[reportDemo]} maintenant={maintenant} />); });
  const bouton = rendu.root.findAllByType(View).find((vue) => vue.props.accessibilityRole === 'button');
  expect(bouton.props.accessibilityLabel).toBe('Class rescheduled tomorrow. Cours fictif. ' + reportDemo.message);
  expect(bouton.props.accessibilityHint).toBe('Opens the relevant day in your schedule.');
});
