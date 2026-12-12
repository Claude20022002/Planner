/**
 * Reprise visuelle (§ 10) : les écrans de Cursor passent au style NativeWind,
 * sans ancien kit, sans point médian entre deux mots, avec les groupes du Compte.
 */
import fs from 'fs';
import path from 'path';
import { espacesPourLeWeb } from '../src/compte/surLeWeb';
import { textesCompte } from '../src/compte/textes';
import { textesEtudes } from '../src/etudes/textes';
import { textesRessources } from '../src/ressources/textes';

const src = path.join(__dirname, '..', 'src');
const lire = (...p) => fs.readFileSync(path.join(src, ...p), 'utf8');

const ECRANS = [
  ['app', '(onglets)', 'ressources.jsx'],
  ['app', 'compte.jsx'],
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

test('le Compte, ouvert depuis l\'avatar, a un bouton retour', () => {
  const compte = lire('app', 'compte.jsx');
  expect(compte).toMatch(/espaces=\{false\}/);
  expect(compte).toMatch(/BoutonEntete/);
  // La même flèche de retour que les autres écrans (audit MOB-15, G10-8)
  expect(compte).toMatch(/icone=\{ArrowLeft\}/);
  expect(compte).toMatch(/router\.back\(\)/);
});

test('le Compte groupe les réglages et met la déconnexion en couleur annule', () => {
  const compte = lire('app', 'compte.jsx');
  expect(compte).toMatch(/text-annule/);
  expect(compte).toMatch(/bg-cellule/);
  expect(compte).toMatch(/\/changer-mot-de-passe/);
  expect(compte).not.toMatch(/etablissement|nom_ecole|nomEcole/);
  expect(textesCompte('fr').motDePasseAide.length).toBeGreaterThan(0);
  expect(textesCompte('en').motDePasseAide).not.toBe(textesCompte('fr').motDePasseAide);
});

test('le Compte ouvre Planner et la Bibliothèque sur le web, déjà connecté', () => {
  const compte = lire('app', 'compte.jsx');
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
  expect(photo).toMatch(/h-\[72px\] w-\[72px\]/);
  expect(photo).toMatch(/bg-accent/);
  expect(photo).toMatch(/text-sur-accent/);
  expect(photo).toMatch(/textes\.photoLabel/);
  expect(photo).toMatch(/textes\.retirerPhoto/);
  expect(photo).toMatch(/textes\.photoRefusee/);
  expect(logique).toMatch(/compte\.photo\./);
  expect(logique).toMatch(/launchImageLibraryAsync/);
  expect(logique).not.toMatch(/launchCameraAsync/);
  expect(logique).not.toMatch(/planner\(/);
  expect(textesCompte('fr').photoLabel).toBe('Photo de profil, toucher pour la changer');
  expect(textesCompte('en').photoLabel).not.toBe(textesCompte('fr').photoLabel);
  expect(textesCompte('fr').photoRefusee).not.toMatch(/ · /);
});

test('Ressources et le Compte jouent la cascade une seule fois par écran', () => {
  const ressources = lire('app', '(onglets)', 'ressources.jsx');
  const compte = lire('app', 'compte.jsx');
  expect(ressources.match(/useCascade\(/g)).toHaveLength(1);
  expect(ressources).toMatch(/useCascade\(CASCADE, !vide\)/);
  expect(ressources).toMatch(/<Apparition /);
  expect(compte.match(/useCascade\(/g)).toHaveLength(1);
  expect(compte).toMatch(/useCascade\(CASCADE, true\)/);
  expect(compte).toMatch(/<Apparition /);
});

test('Ressources garde les lignes de menu et dit quand la liste est vide', () => {
  const ressources = lire('app', '(onglets)', 'ressources.jsx');
  expect(ressources).toMatch(/LigneMenu/);
  expect(ressources).toMatch(/<Groupe/);
  expect(ressources).toMatch(/textesRessources/);
  expect(textesRessources('fr').vide.length).toBeGreaterThan(0);
  expect(textesRessources('en').vide).not.toBe(textesRessources('fr').vide);
});

test('Études joue la cascade une seule fois et dit quand la liste est vide', () => {
  const etudes = lire('app', '(onglets)', 'etudes.jsx');
  expect(etudes.match(/useCascade\(/g)).toHaveLength(1);
  expect(etudes).toMatch(/useCascade\(CASCADE, !vide\)/);
  expect(etudes).toMatch(/<Apparition /);
  expect(etudes).toMatch(/LigneMenu/);
  expect(textesEtudes('fr').vide.length).toBeGreaterThan(0);
  expect(textesEtudes('en').vide).not.toBe(textesEtudes('fr').vide);
});

test('la bibliothèque et les idées montrent un squelette pendant le chargement', () => {
  expect(lire('ui', 'EtatLecture.jsx')).toMatch(/SqueletteListe/);
  expect(lire('app', 'bibliotheque.jsx')).toMatch(/etat="chargement"/);
  expect(lire('app', 'idees', 'index.jsx')).toMatch(/etat="chargement"/);
  expect(lire('bibliotheque', 'Etagere.jsx')).toMatch(/rounded-petit/);
  expect(lire('bibliotheque', 'Etagere.jsx')).toMatch(/bg-cellule/);
});
