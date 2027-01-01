// Rôle : heures et type sur la ligne d'absence, et le bouton Semestre en cours.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text, View } from 'react-native';
import FiltreAnneeSemestre from '../src/etudes/FiltreAnneeSemestre';
import LigneAbsence from '../src/etudes/LigneAbsence';
import { mettreEnForme, plageLue, plageVisible, typeSeance } from '../src/etudes/absences';
import { fr } from '../src/etudes/textes';

jest.mock('../../shared/dates.js', () => {
  const reel = jest.requireActual('../../shared/dates.js');
  return { ...reel, aujourdhui: jest.fn(() => '2026-10-15') };
});
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return (props) => <View {...props} />;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
// Le contenu défilant charge le moteur d'animation, qui ne démarre pas hors d'un téléphone
jest.mock('../src/verre/Defilement', () => require('../aides-test/feuille'));

const { aujourdhui } = require('../../shared/dates.js');
const { planner } = require('../src/api/client');

const ANNEES = [{
  id_annee: 2, libelle: '2026-2027', active: true, date_debut: '2026-09-01', date_fin: '2027-07-15',
  periodes: [
    { id_periode: 9, libelle: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-15' },
    { id_periode: 10, libelle: 'S2', date_debut: '2027-02-01', date_fin: '2027-06-30' },
  ],
}];

const txLigne = { seance: fr.etudes.absences.seance, etats: fr.etudes.absences.etats };
const txFiltre = {
  annee: 'Année', semestre: 'Semestre', touteAnnee: 'Toute l’année', tout: 'Tout', semestreEnCours: 'Semestre en cours',
};

global.IS_REACT_ACT_ENVIRONMENT = true;

const chaines = (rendu) => rendu.root.findAllByType(Text).map((n) => (
  [].concat(n.props.children).filter((enfant) => typeof enfant === 'string' || typeof enfant === 'number').join('')
));
const etiquette = (rendu) => rendu.root.findAll((n) => n.props.accessibilityRole === 'checkbox')[0].props.accessibilityLabel;
const parler = (texte) => String(texte).replace(/\u00a0/g, ' ');

const monterLigne = (absence) => {
  let rendu;
  act(() => {
    rendu = create(
      <LigneAbsence absence={absence} coche={false} langue="fr" tx={txLigne} onPress={() => {}} />,
    );
  });
  return rendu;
};

const ligne = (reste) => ({
  date: '2026-12-03', course: 'Algorithmique', etat: 'a_justifier', peut_deposer: true, ...reste,
});

test('le type affiché est CM, TD, TP ou Projet', () => {
  expect(['CM', 'TD', 'TP', 'Projet'].map(typeSeance)).toEqual(['CM', 'TD', 'TP', 'Projet']);
  expect(typeSeance('Séminaire')).toBe('');
  expect(typeSeance('td')).toBe('');
  expect(typeSeance('')).toBe('');
  const resume = mettreEnForme([
    { id_affectation: 1, cours: 'Algo', date: '2026-12-03', type_seance: 'TD' },
    { id_affectation: 2, cours: 'Algo', date: '2026-12-04', type_seance: 'Séminaire' },
    { id_affectation: 3, cours: 'Algo', date: '2026-12-05', type_seance: 'Projet' },
  ]);
  expect(resume.absences.map((absence) => absence.type_seance)).toEqual(['TD', '', 'Projet']);
});

test('la ligne dit le début et la fin, le type en petit, et l’heure parlée', () => {
  const rendu = monterLigne(ligne({ heure_debut: '08:00', heure_fin: '09:45', type_seance: 'TD' }));
  const lue = plageLue('08:00', '09:45', 'fr');
  expect(parler(plageVisible('08:00:00', '09:45:00', 'fr'))).toBe('8 h à 9 h 45');
  expect(parler(lue)).toBe('de 8 h à 9 h 45');
  expect(parler(chaines(rendu).join(' '))).toContain('8 h à 9 h 45');
  expect(chaines(rendu)).toContain(' TD');
  expect(etiquette(rendu)).toContain(lue);
  expect(etiquette(rendu)).toContain('TD');
  act(() => rendu.unmount());
});

test('une seule heure reste seule, sans tiret, et un type inconnu ne s’affiche pas', () => {
  const debut = monterLigne(ligne({ heure_debut: '08:00', heure_fin: '', type_seance: '' }));
  expect(parler(plageVisible('08:00', '', 'fr'))).toBe('8 h');
  expect(parler(chaines(debut).join(' '))).toContain('8 h');
  expect(chaines(debut).join(' ')).not.toContain(' à ');
  expect(parler(etiquette(debut))).toContain('8 h');
  expect(chaines(debut).join(' ')).not.toMatch(/\b(CM|TD|TP|Projet)\b/);
  act(() => debut.unmount());

  const fin = monterLigne(ligne({ heure_debut: '', heure_fin: '09:45', type_seance: 'Séminaire' }));
  expect(parler(plageVisible('', '09:45', 'fr'))).toBe('9 h 45');
  expect(parler(chaines(fin).join(' '))).toContain('9 h 45');
  expect(chaines(fin).join(' ')).not.toContain(' à ');
  expect(chaines(fin).join(' ')).not.toContain('Séminaire');
  expect(etiquette(fin)).not.toContain('Séminaire');
  act(() => fin.unmount());
});

const boutons = (rendu, nom) => rendu.root.findAll((n) => (
  n.type === View && n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === nom
));

const monterFiltre = async (props) => {
  planner.mockResolvedValue(ANNEES);
  let rendu;
  const onChoix = jest.fn();
  await act(async () => {
    rendu = create(<FiltreAnneeSemestre tx={txFiltre} onChoix={onChoix} {...props} />);
  });
  return { rendu, onChoix };
};

const choisirSemestre = async (rendu, libelle) => {
  const puce = boutons(rendu, libelle)[0];
  await act(async () => { puce.props.onPress(); });
  const option = rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && n.props.accessibilityLabel === 'S2')[0]
    || rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && n.props.accessibilityLabel === 'S1')[0];
  await act(async () => { option.props.onPress(); });
};

beforeEach(() => {
  jest.clearAllMocks();
  aujourdhui.mockReturnValue('2026-10-15');
});

test('le bouton apparaît hors du semestre du jour, le remet, puis disparaît', async () => {
  const { rendu, onChoix } = await monterFiltre({ semestreEnCours: true });
  expect(boutons(rendu, 'Semestre en cours')).toHaveLength(0);
  await choisirSemestre(rendu, 'S1');
  const bouton = boutons(rendu, 'Semestre en cours');
  expect(bouton).toHaveLength(1);
  expect(bouton[0].props.className).toContain('min-h-12');
  await act(async () => { bouton[0].props.onPress(); });
  expect(onChoix).toHaveBeenLastCalledWith({ idAnnee: 2, idPeriode: 9 }, expect.objectContaining({ id_annee: 2 }));
  expect(boutons(rendu, 'Semestre en cours')).toHaveLength(0);
  act(() => rendu.unmount());
});

test('sans semestre pour aujourd’hui, et sur Mes notes, le bouton reste absent', async () => {
  aujourdhui.mockReturnValue('2027-01-20');
  const hors = await monterFiltre({ semestreEnCours: true });
  await act(async () => { boutons(hors.rendu, 'Tout')[0].props.onPress(); });
  const s1 = hors.rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && n.props.accessibilityLabel === 'S1')[0];
  await act(async () => { s1.props.onPress(); });
  expect(boutons(hors.rendu, 'Semestre en cours')).toHaveLength(0);
  act(() => hors.rendu.unmount());

  aujourdhui.mockReturnValue('2026-10-15');
  const notes = await monterFiltre({});
  await choisirSemestre(notes.rendu, 'S1');
  expect(boutons(notes.rendu, 'Semestre en cours')).toHaveLength(0);
  act(() => notes.rendu.unmount());

  const src = fs.readFileSync(path.join(__dirname, '../src/app/etudes/resultats.jsx'), 'utf8');
  expect(src).not.toMatch(/semestreEnCours/);
});
