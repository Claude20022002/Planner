// Rôle : détail d'un cours (avenant 2, § 9) : classe de la séance, devoirs et échéances, supports, questions, séance retrouvée, textes et branchement.
import fs from 'fs';
import path from 'path';
import { classeDeLaSeance, derniersSupports, devoirsDuCours, echeance, estRepondue, etatDErreur, retenirSeance, retrouverSeance } from '../src/seance/donnees';
import { ecrireCache } from '../src/cache';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn(async () => ({ fils: [], curseur: null })), biblio: jest.fn(), entetesAuthentifies: () => ({}), ErreurApi: class extends Error {} }));

const src = path.join(__dirname, '..', 'src');
const lire = (...p) => fs.readFileSync(path.join(src, ...p), 'utf8');

test('cours et groupe de la séance, lus dans la réponse de l\'emploi du temps', () => {
  expect(classeDeLaSeance({ raw: { cours: { id_cours: 7 }, groupe: { id_groupe: 12 } } })).toEqual({ idCours: '7', idGroupe: '12' });
  expect(classeDeLaSeance({ raw: { cours: { id_cours: 7 } } })).toBeNull();
  expect(classeDeLaSeance({})).toBeNull();
});

describe('à rendre', () => {
  const maintenant = new Date(2026, 11, 9, 10, 0);
  const devoirs = [
    { id: 1, type: 'quiz', titre: 'Quiz 2', date_limite: new Date(2026, 11, 14, 23, 59).toISOString(), module: { id_cours: 7 }, rendu: null },
    { id: 2, type: 'fichier', titre: 'TP 3', date_limite: new Date(2026, 11, 10, 18, 0).toISOString(), id_cours: 7, module: { id_cours: 7 }, rendu: false },
    { id: 3, type: 'fichier', titre: 'Rendu', date_limite: new Date(2026, 11, 11).toISOString(), module: { id_cours: 7 }, rendu: true },
    { id: 4, type: 'quiz', titre: 'Rendu aussi', date_limite: new Date(2026, 11, 11).toISOString(), module: { id_cours: 7 }, rendu: { note: 15 } },
    { id: 5, type: 'quiz', titre: 'Passé', date_limite: new Date(2026, 11, 8).toISOString(), module: { id_cours: 7 }, rendu: null },
    { id: 6, type: 'quiz', titre: 'Autre cours', date_limite: new Date(2026, 11, 12).toISOString(), module: { id_cours: 8 }, rendu: null },
  ];

  test('non rendus, encore ouverts, de ce cours seulement, du plus proche au plus lointain', () => {
    expect(devoirsDuCours(devoirs, '7', maintenant).map((d) => d.id)).toEqual([2, 1]);
  });

  test('échéance en jours de calendrier, urgente sous 48 h', () => {
    expect(echeance(new Date(2026, 11, 9, 18, 0), maintenant)).toEqual({ cle: 'aujourdhui', jours: 0, urgent: true });
    expect(echeance(new Date(2026, 11, 10, 18, 0), maintenant)).toEqual({ cle: 'demain', jours: 1, urgent: true });
    expect(echeance(new Date(2026, 11, 11, 9, 0), maintenant)).toEqual({ cle: 'dansJours', jours: 2, urgent: true });
    expect(echeance(new Date(2026, 11, 14, 23, 59), maintenant)).toEqual({ cle: 'dansJours', jours: 5, urgent: false });
  });
});

test('les trois derniers supports, toutes sections confondues', () => {
  const espace = { sections: [
    { supports: [{ id_support: 1, createdAt: '2026-10-01' }, { id_support: 2, createdAt: '2026-12-01' }] },
    { supports: [{ id_support: 3, createdAt: '2026-11-01' }, { id_support: 4, createdAt: '2026-12-05' }] },
  ] };
  expect(derniersSupports(espace).map((s) => s.id_support)).toEqual([4, 2, 3]);
  expect(derniersSupports(null)).toEqual([]);
});

test('question répondue : la réponse visible, qu\'elle soit à moi ou non', () => {
  expect(estRepondue({ etat: 'avec_reponse' })).toBe(true);
  expect(estRepondue({ etat: 'votre_question_a_recu_une_reponse' })).toBe(true);
  expect(estRepondue({ etat: 'sans_reponse' })).toBe(false);
});

test('un échec dit hors ligne, absent (fonction coupée, classe hors de ses droits) ou erreur', () => {
  expect(etatDErreur({ code: 'RESEAU', status: 0 })).toBe('horsLigne');
  expect(etatDErreur({ status: 503 })).toBe('absent');
  expect(etatDErreur({ status: 403 })).toBe('absent');
  expect(etatDErreur({ status: 404 })).toBe('absent');
  expect(etatDErreur({ statut: 404 })).toBe('absent');
  expect(etatDErreur({ code: 'RESEAU', statut: 0 })).toBe('horsLigne');
  expect(etatDErreur({ status: 500 })).toBe('erreur');
  expect(etatDErreur(new Error('?'))).toBe('erreur');
});

describe('séance retrouvée', () => {
  test('celle qu\'on vient de toucher, sans relecture', async () => {
    const s = { id: 41, date: '2026-12-09', course: 'Analyse' };
    retenirSeance(s);
    await expect(retrouverSeance('41', '2026-12-09')).resolves.toBe(s);
  });

  test('sinon la copie de sa semaine, dates remises en objets (lien d\'une alerte, hors ligne)', async () => {
    await ecrireCache('semaine.2026-12-07', { seances: [{ id: 42, date: '2026-12-10', start: '2026-12-10T08:30:00.000Z', end: null }] });
    const s = await retrouverSeance('42', '2026-12-10');
    expect(s.id).toBe(42);
    expect(s.start).toBeInstanceOf(Date);
    await expect(retrouverSeance('99', '2026-12-10')).resolves.toBeNull();
    await expect(retrouverSeance('42', 'demain')).resolves.toBeNull();
  });
});

test('questions de classe : chemin et filtre de la liste', async () => {
  const { planner } = require('../src/api/client');
  const { chargerFilsQuestions } = require('../src/api/donnees');
  await chargerFilsQuestions(7, 12);
  await chargerFilsQuestions(7, 12, { filtre: 'sans_reponse' });
  expect(planner).toHaveBeenNthCalledWith(1, '/questions-classe/classes/7/12/fils');
  expect(planner).toHaveBeenNthCalledWith(2, '/questions-classe/classes/7/12/fils?filtre=sans_reponse');
});

test('textes du détail en français et en anglais, avec les mêmes clés', () => {
  const i18n = require('../src/i18n').default;
  const fr = i18n.getResource('fr', 'translation', 'app.seance');
  const en = i18n.getResource('en', 'translation', 'app.seance');
  expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
  expect(Object.keys(fr).length).toBeGreaterThan(15);
});

test('toucher une séance ouvre l\'écran du détail ; la feuille du bas a disparu', () => {
  expect(fs.existsSync(path.join(src, 'app', 'seance', '[id].jsx'))).toBe(true);
  expect(fs.existsSync(path.join(src, 'semaine', 'FicheSeance.jsx'))).toBe(false);
  for (const ecran of [['app', '(onglets)', 'index.jsx'], ['app', '(onglets)', 'semaine.jsx']]) {
    expect(lire(...ecran)).toMatch(/ouvrirSeance\(router, /);
  }
  // Poussée native et retour au glissé par défaut ; la séance n'est pas dans la liste des fondus (navigation/transitions.js)
  const { ECRANS_EN_FONDU, OPTIONS_PILE } = require('../src/navigation/transitions');
  expect(OPTIONS_PILE).toMatchObject({ animation: 'default', gestureEnabled: true });
  expect(ECRANS_EN_FONDU).not.toContain('seance/[id]');
});
