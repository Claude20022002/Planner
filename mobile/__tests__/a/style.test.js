jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { contraste } from '../../../shared/couleurs.js';
import { couleurs as charte } from '../../../shared/charte/index.js';
import { THEMES } from '../../src/theme';
import { accentA, DUREE, ESPACE, OMBRE_CARTE, paletteA, RAYON, TAILLES, tailleIcone } from '../../src/a/style';

/**
 * Style de la version A (plan mob-version-a.md, question 3 et § 4.3) : l'accent unique est la
 * couleur de l'école si elle tient 4,5:1 sur les deux fonds du thème, sinon celle de la charte ;
 * la carte du moment garde son texte lisible ; tailles, espaces et durées viennent de la charte.
 */

const THEMES_A = [THEMES.clair, THEMES.sombre];

describe('Style de la version A', () => {
  test('sans couleur d’école : bleu en clair, bleu-clair en sombre', () => {
    expect(accentA(THEMES.clair, null)).toBe(charte.bleu);
    expect(accentA(THEMES.sombre, null)).toBe(charte['bleu-clair']);
  });

  test('la couleur de l’école sert si elle est lisible, sinon la charte la remplace', () => {
    // Bordeaux foncé : lisible sur le clair, pas sur le sombre
    expect(accentA(THEMES.clair, '#7a1f3d')).toBe('#7A1F3D');
    expect(accentA(THEMES.sombre, '#7a1f3d')).toBe(charte['bleu-clair']);
    // Jaune vif : illisible sur le clair ; une valeur abîmée : jamais prise
    expect(accentA(THEMES.clair, '#FFD000')).toBe(charte.bleu);
    expect(accentA(THEMES.clair, 'rouge')).toBe(charte.bleu);
  });

  test.each([null, '#7A1F3D', '#0B6E4F'])('accent %s : 4,5:1 sur le fond et la surface, carte du moment lisible', (ecole) => {
    for (const theme of THEMES_A) {
      const p = paletteA(theme, ecole);
      for (const fond of [p.fond, p.surface]) expect(contraste(p.accent, fond)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.surAccent, p.accent)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.texte, p.fondMoment)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.texteAttenue, p.fondMoment)).toBeGreaterThanOrEqual(4.5);
      // Le grand chiffre, en accent, est un grand texte : 3:1
      expect(contraste(p.accent, p.fondMoment)).toBeGreaterThanOrEqual(3);
    }
  });

  test('en sombre, l’accent de l’école est vérifié avant le repli bleu-clair (A19)', () => {
    // Un bleu nuit d'école tient sur le clair ; sur le fond sombre (#0F1A2B), il tombe à 1,1:1 : repli
    expect(accentA(THEMES.clair, '#001861')).toBe('#001861');
    expect(contraste('#001861', THEMES.sombre.couleurs.fond)).toBeLessThan(4.5);
    expect(accentA(THEMES.sombre, '#001861')).toBe(charte['bleu-clair']);
    // Une couleur d'école claire qui tient sur le sombre est gardée
    expect(accentA(THEMES.sombre, '#9FD3B5')).toBe('#9FD3B5');
  });

  test('cartes : ombre de la charte en clair seulement, lisible par React Native (A18) ; rayons de la charte (A20)', () => {
    expect(paletteA(THEMES.clair, null).ombre).toBe(OMBRE_CARTE);
    expect(paletteA(THEMES.sombre, null).ombre).toBeNull();
    expect(OMBRE_CARTE).not.toMatch(/%/);
    const normaliser = require('@react-native/normalize-colors');
    for (const couleur of OMBRE_CARTE.match(/rgb\([^)]*\)/g)) expect(normaliser(couleur)).not.toBeNull();
    expect(RAYON.carte).toBe(20);
    expect(RAYON.petit).toBe(12);
  });

  test('la carte du moment est teintée d’accent quand la lisibilité le permet', () => {
    for (const theme of THEMES_A) expect(paletteA(theme, null).fondMoment).not.toBe(theme.couleurs.cellule);
  });

  test('tailles, espaces et durées tirés de la charte', () => {
    expect(TAILLES).toEqual({ grandChiffre: 40, titre: 24, titreCarte: 18, texte: 17, petit: 14 });
    expect(ESPACE).toEqual({ xs: 4, s: 8, m: 16, l: 24, xl: 40 });
    expect(DUREE).toEqual({ rapide: 120, normale: 200, lente: 320 });
  });

  test('une icône grandit avec le texte du téléphone, jusqu’à 200 %, et ne rétrécit pas', () => {
    expect(tailleIcone(TAILLES.texte)).toBe(21);
    expect(tailleIcone(TAILLES.texte, 2)).toBe(42);
    expect(tailleIcone(TAILLES.texte, 3)).toBe(42);
    expect(tailleIcone(TAILLES.petit, 0.85)).toBe(18);
  });
});
