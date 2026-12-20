// Rôle : régression du lot 2 de l'audit MOB-15 (L2) : les couleurs d'état ne marquent que des états, et tout ce qui s'écrit dessus se lit.
import fs from 'fs';
import path from 'path';
import { contraste, verifierCouleur } from '../../shared/couleurs.js';
import { couleurs as charte, lignes, scene as sceneCharte } from '../../shared/charte/index.js';
import { couleurType } from '../src/accueil/aVenir';
import { COULEUR_TYPE, couleurDeType, couleurNature, tuileLisible } from '../src/etudes/couleursFrise';
import { actionLisible } from '../src/marque';
import { THEMES, couleurStatut, fondNonLue, fondStatut, fondTeinte, sceneDe } from '../src/theme';
import { couleursRoue } from '../src/ui/rafraichir';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const SRC = path.join(__dirname, '..', 'src');
const fichiers = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const chemin = path.join(dossier, e.name);
  if (e.isDirectory()) return fichiers(chemin);
  return /\.jsx?$/.test(e.name) ? [{ nom: path.relative(SRC, chemin).replace(/\\/g, '/'), code: fs.readFileSync(chemin, 'utf8') }] : [];
});
const sources = fichiers(SRC);
const themes = Object.values(THEMES);
// Couleurs d'école valides, dont les deux mesurées dans MOB-15b (§ 8) et une au ras du seuil
const ECOLES = ['#2A679F', '#0B66D6', '#767676', '#7A1F3D', '#0E7490', '#B5161C', '#000000'];

describe('catégories : la palette des lignes, jamais une couleur d\'état', () => {
  test('la frise et les tuiles de date donnent la même couleur au même type (G6-12)', () => {
    const palette = Object.values(lignes);
    for (const type of Object.keys(COULEUR_TYPE)) {
      expect(couleurType(type)).toBe(couleurDeType(type));
      expect(palette).toContain(couleurDeType(type));
      for (const theme of themes) {
        expect(couleurNature(type, theme)).toBe(couleurType(type));
        expect([...Object.values(theme.statuts), theme.couleurs.enCours, theme.couleurs.reporte, theme.couleurs.annule]).not.toContain(couleurDeType(type));
      }
    }
  });

  test('le jour et le mois d\'une tuile de date se lisent à 4,5:1 pour chaque type (G3-3)', () => {
    for (const type of Object.keys(COULEUR_TYPE)) {
      const { fond, texte } = tuileLisible(couleurDeType(type));
      expect(contraste(texte, fond)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('pastilles et bandeaux d\'état (G3-4)', () => {
  test.each(Object.keys(THEMES))('%s : le statut et le texte du bandeau tiennent 4,5:1 sur leur fond', (id) => {
    const theme = THEMES[id];
    for (const statut of Object.keys(theme.statuts)) {
      const fond = fondStatut(theme, statut);
      expect(contraste(couleurStatut(theme, statut), fond)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(theme.couleurs.lettre, fond)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(theme.couleurs.lettreAttenuee, fond)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test.each(Object.keys(THEMES))('%s : la pastille « en cours » tient avec la couleur de l\'école', (id) => {
    const theme = THEMES[id];
    for (const couleur of [theme.couleurs.accent, ...ECOLES.map((ecole) => actionLisible(ecole, theme))]) {
      expect(contraste(couleur, fondTeinte(theme, couleur))).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('scène des jeux (G11-7)', () => {
  test('sans couleur d\'école : les jetons de la charte', () => {
    const attendue = {
      ciel: charte['bleu-nuit'], collines: sceneCharte['scene-collines'], nuages: sceneCharte['scene-nuages'],
      arbres: sceneCharte['scene-collines'], texte: charte.blanc, texteAttenue: sceneCharte['scene-texte-attenue'],
    };
    expect(sceneDe(charte['bleu-nuit'])).toEqual(attendue);
    expect(sceneDe(charte['bleu-nuit'].toLowerCase())).toEqual(attendue);
    expect(sceneDe(undefined)).toEqual(attendue);
  });

  test.each(ECOLES)('école %s : les deux textes tiennent 4,5:1 sur le ciel, les nuages et les collines', (ecole) => {
    expect(verifierCouleur(ecole, 'principale').valide).toBe(true);
    const scene = sceneDe(ecole);
    expect(scene.ciel).toBe(ecole);
    for (const fond of [scene.ciel, scene.nuages, scene.collines]) {
      expect(contraste(scene.texte, fond)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(scene.texteAttenue, fond)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('roue, interrupteurs et messages d\'erreur', () => {
  test('la roue d\'Android se voit sur son disque dans les deux thèmes (G5-1, G9-2)', () => {
    for (const { couleurs } of themes) {
      const roue = couleursRoue(couleurs);
      expect(contraste(roue.colors[0], roue.progressBackgroundColor)).toBeGreaterThanOrEqual(3);
      expect(contraste(roue.tintColor, couleurs.fond)).toBeGreaterThanOrEqual(3);
    }
  });

  test('chaque RefreshControl prend ces couleurs', () => {
    const hors = sources.filter(({ nom, code }) => /<RefreshControl/.test(code) && !/\{\.\.\.couleursRoue\(/.test(code)).map((f) => f.nom);
    expect(hors).toEqual([]);
  });

  test('un interrupteur ouvert est en couleur d\'action (G9-15, G10-11)', () => {
    const pistes = sources.flatMap(({ nom, code }) => [...code.matchAll(/trackColor=\{\{ true: ([\w.]+)/g)].map((m) => [nom, m[1]]));
    // Les formulaires partagent formulaire/Interrupteur.jsx
    expect(pistes.length).toBeGreaterThanOrEqual(3);
    for (const [, couleur] of pistes) expect(couleur).toBe('couleurs.accent');
  });

  test('aucun texte n\'est écrit en orange, sauf l\'état « bloquée » d\'une demande (G2-9, G7-5, G7-9, G9-10)', () => {
    const orange = sources.filter(({ code }) => /\btext-reporte\b/.test(code)).map((f) => f.nom).sort();
    expect(orange).toEqual(['documents/demandes.js']);
  });
});

describe('fil des alertes (lot 13o) : le fond d’une ligne non lue', () => {
  test('teinté de l’accent, le texte, le texte atténué et l’accent y tiennent 4,5:1, en clair et en sombre', () => {
    for (const theme of themes) {
      for (const accent of [theme.couleurs.accent, ...ECOLES]) {
        const variante = { ...theme, couleurs: { ...theme.couleurs, accent } };
        const fond = fondNonLue(variante);
        for (const texte of [variante.couleurs.lettre, variante.couleurs.lettreAttenuee, accent]) {
          if (fond !== variante.couleurs.cellule) expect(contraste(texte, fond)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  test('avec l’accent de la charte, la ligne non lue se distingue de la cellule dans les deux modes', () => {
    for (const theme of themes) expect(fondNonLue(theme)).not.toBe(theme.couleurs.cellule);
  });
});
