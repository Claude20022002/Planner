// Rôle : A5, l’étape d’une demande se voit sur la liste et sur l’accueil. Le test échoue sans le code du lot.
import fs from 'fs';
import path from 'path';
import { ETATS_DEMANDE } from '../../shared/documents.js';
import { PARCOURS_DEMANDE, rangerDemandes, textesDemandes } from '../src/documents/demandes';
import { demandeAccueil } from '../src/accueil/demande';
import { etapeDite, pastillesDe } from '../src/ui/etapesDemande';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const lire = (...parties) => fs.readFileSync(path.join(__dirname, '..', 'src', ...parties), 'utf8');

test('le parcours des pastilles vient des états communs, dans l’ordre envoyée, en cours, prête', () => {
  expect(PARCOURS_DEMANDE).toEqual(ETATS_DEMANDE.filter((etat) => etat === 'envoyee' || etat === 'en_cours' || etat === 'prete'));
  expect(PARCOURS_DEMANDE).toEqual(['envoyee', 'en_cours', 'prete']);
});

test('une demande du parcours a trois pastilles, l’étape atteinte pleine, et l’étape dite au lecteur d’écran', () => {
  expect(pastillesDe('en_cours')).toEqual([
    { etat: 'envoyee', atteinte: true, enCours: false },
    { etat: 'en_cours', atteinte: true, enCours: true },
    { etat: 'prete', atteinte: false, enCours: false },
  ]);
  expect(etapeDite('fr', 'en_cours')).toBe('Étape 2 sur 3 : En cours');
  expect(etapeDite('en', 'envoyee')).toBe('Step 1 of 3: Sent');
  expect(etapeDite('fr', 'prete')).toBe('Étape 3 sur 3 : Prête');
  expect(textesDemandes('fr').etats.envoyee).toBe('Envoyée');
  expect(textesDemandes('fr').etats).not.toHaveProperty('recue');
});

test('Bloquée, Refusée et Retirée n’ont pas de pastilles', () => {
  for (const etat of ['bloquee', 'refusee', 'retiree']) {
    expect(pastillesDe(etat)).toEqual([]);
    expect(etapeDite('fr', etat)).toBe(textesDemandes('fr').etats[etat]);
  }
  const liste = lire('app', 'documents', 'index.jsx');
  expect(liste).toMatch(/FriseDemande/);
  expect(liste).toMatch(/pastillesDe/);
  expect(lire('ui', 'FriseDemande.jsx')).toMatch(/etapeDite/);
});

test('Documents prêts passe avant En cours, puis Terminées', () => {
  const rang = rangerDemandes([
    { id: 1, etat: 'envoyee' },
    { id: 2, etat: 'prete' },
    { id: 3, etat: 'refusee' },
  ]);
  expect(rang.prets.map((d) => d.id)).toEqual([2]);
  expect(rang.cours.map((d) => d.id)).toEqual([1]);
  expect(rang.terminees.map((d) => d.id)).toEqual([3]);
  const liste = lire('app', 'documents', 'index.jsx');
  const prets = liste.indexOf('titre={tx.prets}');
  const cours = liste.indexOf('titre={tx.cours}');
  const terminees = liste.indexOf('titre={tx.terminees}');
  expect(prets).toBeGreaterThan(-1);
  expect(prets).toBeLessThan(cours);
  expect(cours).toBeLessThan(terminees);
});

test('la carte d’accueil prend une demande prête d’abord, sinon la plus récemment modifiée, et disparaît si tout est clos', () => {
  const liste = [
    { id: 1, etat: 'en_cours', modifie_le: '2026-12-20T10:00:00.000Z' },
    { id: 2, etat: 'prete', modifie_le: '2026-12-18T10:00:00.000Z' },
    { id: 3, etat: 'bloquee', modifie_le: '2026-12-21T10:00:00.000Z' },
    { id: 4, etat: 'refusee', modifie_le: '2026-12-22T10:00:00.000Z' },
    { id: 5, etat: 'retiree', modifie_le: '2026-12-22T11:00:00.000Z' },
  ];
  expect(demandeAccueil(liste).id).toBe(2);
  expect(demandeAccueil(liste.filter((d) => d.etat !== 'prete')).id).toBe(3);
  expect(demandeAccueil([{ id: 4, etat: 'refusee' }, { id: 5, etat: 'retiree' }])).toBeNull();
  expect(demandeAccueil([])).toBeNull();
  const accueil = lire('app', '(onglets)', 'index.jsx');
  expect(accueil).toMatch(/CarteDemande/);
  expect(lire('accueil', 'CarteDemande.jsx')).toMatch(/FriseDemande/);
  expect(lire('accueil', 'CarteDemande.jsx')).toMatch(/fonctionFermee|fermee/);
});
