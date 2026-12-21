// Rôle : écran d'appel (MOB-02) : la liste servie et son compteur, une marque tout de suite confirmée ou reprise, la fermeture confirmée, les refus lus, et rien d'écrit sur le téléphone.
import fs from 'fs';
import path from 'path';
import { Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '12' };
const routeur = {};
const mockDonnees = {
  chargerAppel: jest.fn(),
  ouvrirAppel: jest.fn(),
  marquerEtudiant: jest.fn(),
  fermerAppel: jest.fn(),
};
jest.doMock('../src/api/donnees', () => mockDonnees);
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const SEANCE = { id: 12, cours: 'Analyse fictive', date: '2026-12-17', heure_debut: '09:00', heure_fin: '10:30', salle: 'B12', groupe: 'Groupe A' };
const etudiant = (id, statut) => ({ id_user: id, nom: 'Nom', prenom: id === 1 ? 'Ada' : 'Bob', statut, present: statut !== 'absent' });
const donnees = (extra = {}) => ({
  seance: SEANCE,
  appel: { ouvert: false, ouvert_le: null, ferme_le: null },
  etudiants: [etudiant(1, 'present'), etudiant(2, 'absent')],
  ...extra,
});
const ecran = () => require('../src/app/appel/[id]').default;
const simple = (rendu) => texteEcrit(rendu).replace(/\u00a0/g, ' ');
const toucher = async (rendu, libelle) => {
  const cible = bouton(rendu, libelle);
  expect(cible).toBeDefined();
  await act(async () => {
    await cible.props.onPress();
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(parametres, { id: '12' });
  mockDonnees.chargerAppel.mockResolvedValue(donnees());
  mockDonnees.marquerEtudiant.mockResolvedValue({ statut: 'retard', present: true });
  mockDonnees.ouvrirAppel.mockResolvedValue({});
  mockDonnees.fermerAppel.mockResolvedValue({});
});

test('la liste servie : le cours, son jour, le compteur et les deux états et le bouton d’ouverture', async () => {
  const rendu = await monter(ecran());
  expect(mockDonnees.chargerAppel).toHaveBeenCalledWith('12');
  const texte = simple(rendu);
  expect(texte).toContain('Analyse fictive');
  expect(texte).toContain('B12');
  expect(texte).toContain('Groupe A');
  expect(texte).toContain('1 présent sur 2');
  expect(texte).toContain('Pas encore ouvert');
  expect(parEtiquette(rendu, 'Ada Nom, Présent')).toHaveLength(1);
  expect(parEtiquette(rendu, 'Bob Nom, Absent')).toHaveLength(1);
  expect(bouton(rendu, 'Ouvrir l’appel')).toBeDefined();
});

test('une marque s’affiche tout de suite et se confirme', async () => {
  const rendu = await monter(ecran());
  await toucher(rendu, 'Ada Nom, Présent');
  expect(parRole(rendu, 'radiogroup')).toHaveLength(1);
  expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityState.checked)).toEqual([true, false, false]);
  await toucher(rendu, 'Marquer Retard');
  expect(mockDonnees.marquerEtudiant).toHaveBeenCalledWith('12', 1, 'retard');
  expect(parEtiquette(rendu, 'Ada Nom, Retard')).toHaveLength(1);
  expect(simple(rendu)).toContain('1 présent sur 2 · 1 retard');
});

test('une marque refusée reprend son état d’avant et dit pourquoi, en bandeau lu', async () => {
  mockDonnees.marquerEtudiant.mockRejectedValueOnce({ statut: 403 });
  const rendu = await monter(ecran());
  await toucher(rendu, 'Ada Nom, Présent');
  await toucher(rendu, 'Marquer Absent');
  await act(async () => {});
  expect(parEtiquette(rendu, 'Ada Nom, Présent')).toHaveLength(1);
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  expect(simple(rendu)).toContain('Cette séance ne vous revient pas. Son enseignant seul fait l’appel.');
});

test('hors réseau : la phrase et « Réessayer », qui relit la liste', async () => {
  mockDonnees.chargerAppel.mockRejectedValueOnce({ code: 'RESEAU', statut: 0 });
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Le réseau ne répond pas. Réessayez quand la connexion revient.');
  mockDonnees.chargerAppel.mockResolvedValueOnce(donnees());
  await toucher(rendu, 'Réessayer');
  expect(simple(rendu)).toContain('Analyse fictive');
});

test('séance sans étudiant : une phrase, et le bouton d’appel quand même, car elle se ferme aussi', async () => {
  mockDonnees.chargerAppel.mockResolvedValueOnce(donnees({ etudiants: [] }));
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Aucun étudiant inscrit à cette séance.');
  expect(bouton(rendu, 'Ouvrir l’appel')).toBeDefined();
});

test('un refus de droit ne propose pas « Réessayer » : la séance n’est pas la sienne', async () => {
  mockDonnees.chargerAppel.mockRejectedValueOnce({ statut: 403 });
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Cette séance ne vous revient pas. Son enseignant seul fait l’appel.');
  expect(bouton(rendu, 'Réessayer')).toBeUndefined();
});

test('fermer demande confirmation, puis ferme et relit', async () => {
  const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockDonnees.chargerAppel.mockResolvedValueOnce(donnees({ appel: { ouvert: true, ouvert_le: '2026-12-17T09:05:00', ferme_le: null } }));
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Ouvert à 9');
  await toucher(rendu, 'Fermer l’appel');
  expect(mockDonnees.fermerAppel).not.toHaveBeenCalled();
  expect(alerte.mock.calls[0][0]).toBe('Fermer l’appel ?');
  mockDonnees.chargerAppel.mockResolvedValueOnce(donnees({ appel: { ouvert: false, ouvert_le: null, ferme_le: '2026-12-17T10:00:00' } }));
  await act(async () => {
    await alerte.mock.calls[0][2][1].onPress();
  });
  expect(mockDonnees.fermerAppel).toHaveBeenCalledWith('12');
  expect(simple(rendu)).toContain('Fermé à 10');
  alerte.mockRestore();
});

test('un identifiant qui n’en est pas un ne lit rien et le dit', async () => {
  Object.assign(parametres, { id: 'abc' });
  const rendu = await monter(ecran());
  expect(mockDonnees.chargerAppel).not.toHaveBeenCalled();
  expect(simple(rendu)).toContain('Cette séance n’existe plus.');
});

test('« Faire l’appel » ouvre l’écran de la séance', async () => {
  const AccesAppel = require('../src/appel/AccesAppel').default;
  const rendu = await monter(AccesAppel, { seance: { id: 12 } });
  await toucher(rendu, 'Faire l’appel');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/12');
});

test('aucun nom d’étudiant ne s’écrit sur le téléphone', () => {
  const lire = (...p) => fs.readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');
  for (const fichier of [['app', 'appel', '[id].jsx'], ['appel', 'LigneEtudiant.jsx']]) {
    expect(lire(...fichier)).not.toMatch(/ecrireCache|AsyncStorage/);
  }
});