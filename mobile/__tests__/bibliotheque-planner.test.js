// Rôle : le poids d'un document de la Bibliothèque vient de la vue, le lien du téléchargement, puis la reprise N3.
import fs from 'fs';
import path from 'path';
import { cheminDocument, cheminTelechargement, ficheDepuisVue } from '../src/documents/bibliothequePlanner';

const lire = (...parties) => fs.readFileSync(path.join(__dirname, '..', 'src', ...parties), 'utf8');

const UID = '3f1d6a52-8f1b-4c2e-9d47-0f3a6c5b8e21';

const VUE = {
  uid: UID,
  titre: 'Chapitre 2',
  description: 'Cours et exercices.',
  type: 'cours',
  annee_concernee: 2026,
  cours: { code_cours: 'INF-201' },
  auteur: { id_user: 41 },
  fichier: { type_mime: 'application/pdf', taille: 184320 },
};

test('le poids vient de la vue du document, pas du lien', () => {
  const fiche = ficheDepuisVue(VUE);
  expect(fiche.file_size).toBe(184320);
  expect(fiche.id).toBe(UID);
  expect(fiche.mime_type).toBe('application/pdf');
  expect(fiche).not.toHaveProperty('auteur');
  expect(JSON.stringify(fiche)).not.toMatch(/id_user/);
  expect(ficheDepuisVue({ uid: UID })).toBeNull();
  expect(cheminDocument(UID)).toBe(`/bibliotheque/documents/${UID}`);
  expect(cheminDocument(UID)).not.toMatch(/telechargement/);
  const source = lire('documents', 'bibliothequePlanner.js');
  const lecture = source.slice(source.indexOf('export const chargerDocumentBibliotheque'), source.indexOf('export const lienBibliotheque'));
  expect(lecture).toMatch(/cheminDocument\(uid\)/);
  expect(lecture).not.toMatch(/telechargement|cheminTelechargement/);
});

test('le lien est demandé au téléchargement, puis la fiche reprend (N3)', () => {
  expect(cheminTelechargement(UID)).toBe(`/bibliotheque/documents/${UID}/telechargement`);
  const source = lire('documents', 'bibliothequePlanner.js');
  const lien = source.slice(source.indexOf('export const lienBibliotheque'));
  expect(lien).toMatch(/planner\(cheminTelechargement\(uid\)\)/);
  expect(lien).not.toMatch(/method:\s*'POST'|\/download/);
  const charge = lire('apercu', 'charge.js');
  const lancer = charge.slice(charge.indexOf('export const lancerLien'));
  expect(lancer.indexOf('lienBibliotheque(')).toBeGreaterThan(-1);
  expect(lancer.indexOf('telecharger(')).toBeGreaterThan(lancer.indexOf('lienBibliotheque('));
  expect(lancer.indexOf('telechargerAutorise')).toBeLessThan(lancer.indexOf('lienBibliotheque('));
  const apercu = lire('app', 'apercu.jsx');
  expect(apercu.indexOf('formaterPoids')).toBeLessThan(apercu.indexOf('telecharger()'));
  expect(apercu).not.toMatch(/Animated\.View/);
});
