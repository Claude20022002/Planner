/**
 * Reprise visuelle (§ 10) : les écrans de Cursor passent au style NativeWind,
 * sans ancien kit, sans point médian entre deux mots, avec les groupes du Compte.
 */
import fs from 'fs';
import path from 'path';
import { espacesPourLeWeb } from '../src/compte/surLeWeb';
import { textesCompte } from '../src/compte/textes';

const src = path.join(__dirname, '..', 'src');
const lire = (...p) => fs.readFileSync(path.join(src, ...p), 'utf8');

const ECRANS = [
  ['app', '(onglets)', 'compte.jsx'],
  ['app', 'bibliotheque.jsx'],
  ['app', 'jeux.jsx'],
  ['app', 'document', '[id].jsx'],
  ['app', 'stage', 'index.jsx'],
  ['app', 'idees', 'index.jsx'],
  ['bibliotheque', 'PanneauFiltres.jsx'],
  ['app', 'scanner.jsx'],
  ['app', 'alertes.jsx'],
  ['app', 'telephone.jsx'],
  ['app', 'annonce', '[id].jsx'],
  ['app', 'simulation.jsx'],
  ['app', 'quiz.jsx'],
  ['app', 'quiz-direct', '[id].jsx'],
  ['app', 'jeu-direct', '[id].jsx'],
  ['app', 'resultats', '[id].jsx'],
  ['app', 'terminal.jsx'],
  ['app', 'devoir', '[id].jsx'],
  ['app', 'partie', '[id].jsx'],
  ['app', 'stage', 'partager.jsx'],
  ['app', 'idee.jsx'],
  ['app', 'stage', 'offres', 'index.jsx'],
  ['app', 'stage', 'offres', '[id].jsx'],
  ['bibliotheque', 'Etagere.jsx'],
  ['bibliotheque', 'CarteStage.jsx'],
  ['bibliotheque', 'CarteIdee.jsx'],
  ['bibliotheque', 'CarteOffresStage.jsx'],
  ['quiz', 'QuizFerme.jsx'],
  ['quiz', 'ReponseDirect.jsx'],
  ['quiz', 'QuestionPartie.jsx'],
  ['jeux', 'BandeTerminal.jsx'],
  ['jeux', 'GroupeJeux.jsx'],
  ['jeux', 'ChoixPersonnage.jsx'],
  ['jeux', 'AtelierSimulation.jsx'],
  ['jeux', 'SolutionSimulation.jsx'],
  ['alertes', 'PropositionAlertes.jsx'],
  ['documents', 'Lecteur.jsx'],
];

test('les écrans repris n\'utilisent plus l\'ancien kit ni un point médian', () => {
  for (const morceaux of ECRANS) {
    const texte = lire(...morceaux);
    expect(texte).not.toMatch(/creerStyles/);
    expect(texte).not.toMatch(/MaterialCommunityIcons/);
    expect(texte).not.toMatch(/ · /);
    expect(texte).not.toMatch(/from 'lucide-react-native';/);
  }
});

test('le scanner et le lecteur de documents annoncent leur rôle en tête', () => {
  expect(lire('app', 'scanner.jsx').startsWith('// Rôle :')).toBe(true);
  expect(lire('documents', 'Lecteur.jsx').startsWith('// Rôle :')).toBe(true);
});

test('le Compte, devenu un onglet, est un écran racine sans bouton retour (avenant 5, § 3.1)', () => {
  const compte = lire('app', '(onglets)', 'compte.jsx');
  expect(compte).toMatch(/<Ecran titre=\{t\('app\.onglets\.compte'\)\}>/);
  expect(compte).not.toMatch(/BoutonEntete|ArrowLeft/);
});

test('le Compte groupe les réglages et met la déconnexion en couleur annule', () => {
  const compte = lire('app', '(onglets)', 'compte.jsx');
  expect(compte).toMatch(/text-annule/);
  expect(compte).toMatch(/bg-cellule/);
  expect(compte).toMatch(/\/compte\/mot-de-passe/);
  expect(compte).not.toMatch(/etablissement|nom_ecole|nomEcole/);
  expect(textesCompte('fr').motDePasseAide.length).toBeGreaterThan(0);
  expect(textesCompte('en').motDePasseAide).not.toBe(textesCompte('fr').motDePasseAide);
});

test('le Compte ouvre Planner et la Bibliothèque sur le web, déjà connecté', () => {
  const compte = lire('app', '(onglets)', 'compte.jsx');
  const groupe = lire('compte', 'GroupeSurLeWeb.jsx');
  expect(compte).toMatch(/GroupeSurLeWeb/);
  expect(groupe).toMatch(/ouvrirSurLeWeb\(adresseEspace/);
  expect(groupe).toMatch(/accessibilityRole="link"/);
  expect(groupe).toMatch(/ExternalLink/);
  expect(groupe).not.toMatch(/apresFermeture/);
  expect(espacesPourLeWeb('etudiant').map((e) => e.code)).toEqual(['planner', 'bibliotheque']);
  expect(espacesPourLeWeb('etudiant').every((e) => e.adresse)).toBe(true);
  expect(espacesPourLeWeb('enseignant').map((e) => e.code)).not.toContain('quiz');
  const fr = textesCompte('fr');
  const en = textesCompte('en');
  expect(fr.surLeWeb).toBe('Sur le web');
  expect(fr.surLeWebAide).toBe('Ouvre le site complet, sans vous reconnecter.');
  expect(en.surLeWeb).not.toBe(fr.surLeWeb);
  expect(en.surLeWebAide).not.toBe(fr.surLeWebAide);
  expect(`${fr.surLeWeb} ${fr.surLeWebAide} ${en.surLeWeb} ${en.surLeWebAide}`).not.toMatch(/ · /);
});

test('la photo de profil est un rond local, avec une phrase si l’accès est refusé', () => {
  const photo = lire('compte', 'PhotoProfil.jsx');
  const logique = lire('compte', 'photo.js');
  expect(photo).toMatch(/const ROND = 88;/);
  expect(photo).toMatch(/style=\{\{ width: ROND, height: ROND, borderRadius: ROND \/ 2 \}\}/);
  expect(photo).toMatch(/bg-accent/);
  expect(photo).toMatch(/text-sur-accent/);
  expect(photo).toMatch(/textes\.photoLabel/);
  expect(photo).toMatch(/textes\.retirerPhoto/);
  expect(photo).toMatch(/textes\.photoRefusee/);
  expect(logique).toMatch(/compte\.photo\./);
  expect(logique).toMatch(/launchImageLibraryAsync/);
  expect(logique).not.toMatch(/launchCameraAsync/);
  expect(logique).not.toMatch(/planner\(/);
  expect(textesCompte('fr').photoLabel).toBe('Photo de profil. Touchez pour la changer.');
  expect(textesCompte('en').photoLabel).not.toBe(textesCompte('fr').photoLabel);
  expect(textesCompte('fr').photoRefusee).not.toMatch(/ · /);
});

test('le Compte joue la cascade une seule fois', () => {
  const compte = lire('app', '(onglets)', 'compte.jsx');
  expect(compte.match(/useCascade\(/g)).toHaveLength(1);
  expect(compte).toMatch(/useCascade\(CASCADE, true\)/);
  expect(compte).toMatch(/<Apparition /);
});

test('la bibliothèque et les idées montrent un squelette pendant le chargement', () => {
  expect(lire('ui', 'EtatLecture.jsx')).toMatch(/SqueletteListe/);
  expect(lire('app', 'bibliotheque.jsx')).toMatch(/etat="chargement"/);
  expect(lire('app', 'idees', 'index.jsx')).toMatch(/etat="chargement"/);
  expect(lire('bibliotheque', 'Etagere.jsx')).toMatch(/rounded-petit/);
  expect(lire('bibliotheque', 'Etagere.jsx')).toMatch(/bg-cellule/);
});
