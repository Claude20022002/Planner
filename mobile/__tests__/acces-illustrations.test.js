// Rôle : régression des écrans d'accès illustrés (MOB-17) : textes, mot de passe masqué,
// décor hors du lecteur d'écran, poids et couleurs de la charte.
import fs from 'fs';
import path from 'path';
import { BANDES, CADRE, PIECES, SEUIL_ECHELLE, SEUIL_LARGEUR, debutContenu, nueeVisible, placer } from '../src/acces/Nuee';
import { COULEURS, NOMS } from '../src/acces/pictogrammes';
import { fr, en } from '../src/textesInstallation';

const RACINE = path.join(__dirname, '..');
const SRC = path.join(RACINE, 'src');
const lire = (...morceaux) => fs.readFileSync(path.join(SRC, ...morceaux), 'utf8');

const MOTS_DE_PASSE = [
  ['app', 'mot-de-passe-oublie.jsx'],
  ['app', 'reinitialiser-mot-de-passe.jsx'],
  ['app', 'changer-mot-de-passe.jsx'],
];

describe('textes et invariants des écrans d\'accès', () => {
  test('« Votre compte est créé par l\'école. », « Changer d\'école », cadre 240 × 88', () => {
    const connexion = lire('app', 'connexion.jsx');
    const i18n = lire('i18n.js');
    expect(i18n).toContain('Votre compte est créé par l’école.');
    expect(fr.installation.changerEcole).toBe('Changer d’école');
    expect(en.installation.changerEcole).toBe('Change school');
    expect(connexion).toMatch(/t\('app\.connexion\.aide'\)/);
    expect(connexion).toMatch(/t\('app\.installation\.changerEcole'\)/);
    expect(connexion).toMatch(/width: 240, height: 88/);
  });

  test('le mot de passe reste masqué tant que l\'œil n\'a pas été pressé', () => {
    const formulaire = lire('auth', 'Formulaire.jsx');
    const mdp = formulaire.slice(formulaire.indexOf('export function ChampMotDePasse'), formulaire.indexOf('export function Bouton'));
    expect(mdp).toMatch(/useState\(false\)/);
    expect(mdp).toMatch(/secureTextEntry=\{!visible\}/);
  });
});

describe('décor de la nuée', () => {
  test('l\'adresse et la connexion passent le décor, y compris la confirmation et l\'étape du code', () => {
    const connexion = lire('app', 'connexion.jsx');
    const installation = lire('app', 'installation.jsx');
    expect(connexion.match(/decor="connexion"/g)).toHaveLength(2);
    const ecrans = installation.split('<EcranAcces').slice(1);
    expect(ecrans).toHaveLength(3);
    expect(ecrans[0]).not.toMatch(/decor/);
    expect(ecrans[1]).toMatch(/decor="adresse"/);
    expect(ecrans[2]).toMatch(/decor="adresse"/);
  });

  test.each(MOTS_DE_PASSE)('%s/%s n\'a pas de décor', (...chemin) => {
    expect(lire(...chemin)).not.toMatch(/decor/);
  });

  test('sans décor, EcranAcces garde la marge d\'aujourd\'hui', () => {
    const formulaire = lire('auth', 'Formulaire.jsx');
    expect(formulaire).toMatch(/decor \? debutContenu\(decor, width, fontScale, marges\.top\) : marges\.top \+ 32/);
  });

  test('le calque est hors de l\'arbre d\'accessibilité et ne reçoit pas les touchers', () => {
    const nuee = lire('acces', 'Nuee.jsx');
    expect(nuee).toMatch(/pointerEvents="none"/);
    expect(nuee).toMatch(/accessible=\{false\}/);
    expect(nuee).toMatch(/accessibilityElementsHidden/);
    expect(nuee).toMatch(/importantForAccessibility="no-hide-descendants"/);
  });

  test('aucune animation dans le calque', () => {
    const nuee = lire('acces', 'Nuee.jsx');
    const pictos = lire('acces', 'pictogrammes.js');
    expect(`${nuee}\n${pictos}`).not.toMatch(/Animated|useReducedMotion|withTiming|withSpring|reanimated|Animated\./);
  });

  test('en droite à gauche, toute la bande est miroir', () => {
    expect(lire('acces', 'Nuee.jsx')).toMatch(/I18nManager\.isRTL \? \[\{ scaleX: -1 \}\] : undefined/);
  });
});

describe('positions, seuils et contenu', () => {
  test('huit objets par écran, aux coordonnées des maquettes', () => {
    expect(PIECES.adresse).toEqual([
      ['cahier', 18, 46, 58, 10],
      ['etoile', 92, 38, 42, -8],
      ['crayon', 138, 52, 86, -32],
      ['horloge', 248, 42, 78, 5],
      ['livre', 28, 128, 74, -7],
      ['cloche', 124, 150, 68, 8],
      ['toque', 206, 138, 78, -6],
      ['calendrier', 292, 156, 70, 9],
    ]);
    expect(PIECES.connexion).toEqual([
      ['etoile', 14, 40, 34, -10],
      ['livre', 54, 46, 48, 7],
      ['crayon', 112, 36, 62, -34],
      ['horloge', 186, 40, 52, 4],
      ['toque', 250, 44, 50, -8],
      ['cloche', 318, 58, 46, 12],
      ['calendrier', 22, 92, 44, 8],
      ['cahier', 312, 108, 44, -8],
    ]);
    expect(NOMS.sort()).toEqual(['cahier', 'calendrier', 'cloche', 'crayon', 'etoile', 'horloge', 'livre', 'toque']);
    expect(BANDES.adresse).toEqual({ hauteur: 280, contenu: 300 });
    expect(BANDES.connexion).toEqual({ hauteur: 146, contenu: 135 });
  });

  test('à 390 px, les positions sont celles des maquettes ; ailleurs, elles suivent largeur / 390', () => {
    expect(CADRE).toBe(390);
    expect(placer('adresse', 390)[0]).toEqual({ nom: 'cahier', x: 18, y: 46, cote: 58, rotation: 10 });
    const double = placer('connexion', 780)[0];
    expect(double).toEqual({ nom: 'etoile', x: 28, y: 80, cote: 68, rotation: -10 });
  });

  test('la nuée se retire sous 360 px et dès l\'échelle 1,3 ; le contenu reprend la place d\'aujourd\'hui', () => {
    expect(SEUIL_LARGEUR).toBe(360);
    expect(SEUIL_ECHELLE).toBe(1.3);
    expect(nueeVisible(390, 1)).toBe(true);
    expect(nueeVisible(360, 1.29)).toBe(true);
    expect(nueeVisible(359, 1)).toBe(false);
    expect(nueeVisible(390, 1.3)).toBe(false);
    expect(nueeVisible(390, 2)).toBe(false);
    expect(debutContenu('adresse', 390, 1, 47)).toBe(300);
    expect(debutContenu('connexion', 390, 1, 47)).toBe(135);
    expect(debutContenu('adresse', 390, 1.3, 47)).toBe(79);
    expect(debutContenu('adresse', 320, 1, 47)).toBe(79);
    expect(debutContenu('adresse', 780, 1, 0)).toBe(600);
  });
});

describe('couleurs et poids', () => {
  test('les seules couleurs des pictogrammes sont les quatre de la charte', () => {
    const source = lire('acces', 'pictogrammes.js');
    const hex = [...source.matchAll(/#[0-9A-Fa-f]{3,8}\b/g)].map((m) => m[0].toUpperCase());
    const attendues = new Set(COULEURS.map((c) => c.toUpperCase()));
    expect(attendues).toEqual(new Set(['#17395C', '#2A679F', '#A6CAEE', '#FFFFFF']));
    expect(hex.length).toBeGreaterThan(0);
    for (const couleur of hex) expect(attendues.has(couleur)).toBe(true);
    expect(new Set(hex)).toEqual(attendues);
  });

  test('pictogrammes.js reste sous 200 Kio', () => {
    const octets = fs.statSync(path.join(SRC, 'acces', 'pictogrammes.js')).size;
    expect(octets).toBeLessThan(200 * 1024);
  });
});
