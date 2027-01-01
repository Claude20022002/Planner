// Rôle : régression des retours de l'essai iPhone du 28 déc. : Compte plus court, Carrière à l'étudiant seul, interrupteurs centrés, bouton du stage détaché de la première carte.
import fs from 'fs';
import path from 'path';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const mockCompte = { utilisateur: { id_user: 7, role: 'etudiant' }, deconnexion: jest.fn() };
const mockTheme = { preference: { mode: 'automatique' }, changer: jest.fn() };
const mockVide = () => ({ __esModule: true, default: () => null });
jest.mock('../src/auth/AuthContext', () => ({ useAuth: () => mockCompte }));
jest.mock('../src/theme', () => ({ ...jest.requireActual('../src/theme'), usePreferenceTheme: () => mockTheme }));
jest.mock('../src/compte/GroupeAlertes', () => mockVide());
jest.mock('../src/compte/GroupeSurLeWeb', () => mockVide());
jest.mock('../src/compte/PhotoProfil', () => mockVide());
jest.mock('../src/compte/GroupeCarriere', () => ({ __esModule: true, default: () => require('react').createElement('Carriere') }));
jest.mock('../src/agenda', () => ({ ajouterAuCalendrier: jest.fn() }));
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.mock('../src/api/donnees', () => ({ chargerConventions: jest.fn(async () => []) }));

const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur });
const i18n = require('../src/i18n').default;
const Compte = () => require('../src/app/(onglets)/compte').default;
const toucher = (rendu, libelle) => act(async () => { bouton(rendu, libelle).props.onPress(); });
const SRC = path.join(__dirname, '..', 'src');

beforeEach(async () => {
  mockCompte.utilisateur = { id_user: 7, role: 'etudiant' };
  await act(async () => { i18n.changeLanguage('fr'); });
});

test('la carrière reste à l’étudiant ; le prof n’a que sa fiche', async () => {
  const { textesFiche } = require('../src/compte/ficheTextes');
  const etudiant = await monter(Compte());
  expect(etudiant.root.findAllByType('Carriere')).toHaveLength(1);
  expect(texteEcrit(etudiant)).not.toContain(textesFiche('fr').compteTitre);
  // Une seule entrée vers les absences : les applications (MOB-31)
  expect(texteEcrit(etudiant)).not.toMatch(/absence/i);

  mockCompte.utilisateur = { id_user: 8, role: 'enseignant' };
  const prof = await monter(Compte());
  expect(prof.root.findAllByType('Carriere')).toHaveLength(0);
  await toucher(prof, `${textesFiche('fr').compteTitre}. ${textesFiche('fr').compteAide}`);
  expect(routeur.push).toHaveBeenCalledWith('/compte/fiche-enseignant');
});

test('langue et apparence : une ligne avec la valeur, les choix seulement à l’appui', async () => {
  const rendu = await monter(Compte());
  expect(parRole(rendu, 'radio')).toHaveLength(0);
  expect(texteEcrit(rendu)).not.toContain('English');
  expect(texteEcrit(rendu)).not.toContain('Sombre');

  await toucher(rendu, 'Apparence, Auto');
  expect(parRole(rendu, 'radio').map((r) => [r.props.accessibilityLabel, r.props.accessibilityState.selected])).toEqual([['Auto', true], ['Clair', false], ['Sombre', false]]);
  await toucher(rendu, 'Sombre');
  expect(mockTheme.changer).toHaveBeenCalledWith({ mode: 'sombre' });
  expect(parRole(rendu, 'radio')).toHaveLength(0);

  await toucher(rendu, 'Langue, Français');
  await toucher(rendu, 'English');
  expect(i18n.language).toBe('en');
  expect(parEtiquette(rendu, 'Language, English').length).toBeGreaterThan(0);
});

test('un interrupteur est au milieu de sa ligne, avec son nom et son erreur lus', async () => {
  const { StyleSheet, Switch } = require('react-native');
  const changer = jest.fn();
  const rendu = await monter(require('../src/formulaire/Interrupteur').default, { libelle: 'Afficher mon nom complet', valeur: false, onChanger: changer, erreur: 'Accord requis' });
  const bascule = rendu.root.findByType(Switch);
  expect(StyleSheet.flatten(bascule.props.style).alignSelf).toBe('center');
  expect([bascule.props.accessibilityLabel, bascule.props.accessibilityHint, bascule.props.disabled]).toEqual(['Afficher mon nom complet', 'Accord requis', false]);
  bascule.props.onValueChange(true);
  expect(changer).toHaveBeenCalledWith(true);
});

test('aucun écran ne pose l’interrupteur de React Native lui-même', () => {
  const fichiers = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? fichiers(path.join(dossier, e.name)) : [path.join(dossier, e.name)]));
  const directs = fichiers(SRC).filter((f) => /\.jsx$/.test(f) && /<Switch\b/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(SRC, f).replace(/\\/g, '/'));
  expect(directs).toEqual(['ui/Bascule.jsx']);
});

test('Mon stage : le bouton a la même marge en bas qu’en haut', async () => {
  const rendu = await monter(require('../src/app/stage/moi/index').default);
  const zone = rendu.root.find((n) => typeof n.props.className === 'string' && /min-h-12/.test(n.props.className) && /bg-accent/.test(n.props.className) && typeof n.props.onPress === 'function');
  expect(zone.props.className).toMatch(/\bmy-4\b/);
});
