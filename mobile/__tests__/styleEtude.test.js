jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { contraste } from '../../shared/couleurs.js';
import { mouvement as charte } from '../../shared/charte/index.js';
import { THEMES } from '../src/theme';
import { ICONES } from '../src/ui/Icone';
import { couleursBouton, tonPastille } from '../src/ui/tons';

/**
 * Étude du style (etude/mob-style-application) : le thème complété depuis la charte (§ 5.1), les
 * icônes Lucide, et des pastilles et boutons lisibles (WCAG AA, 4,5:1) dans les deux thèmes.
 */

const themes = Object.values(THEMES);
const STATUTS = ['planifie', 'confirme', 'reporte', 'a_reprogrammer', 'annule', 'realise', 'live', 'next'];

describe('Thème complété depuis la charte', () => {
  test('six tailles de texte, les mêmes dans les deux thèmes', () => {
    for (const t of themes) {
      expect(t.texte).toEqual({ titreEcran: 28, titre: 22, intertitre: 17, texte: 16, petit: 14, legende: 12 });
    }
  });

  test('espaces sur la grille de 4', () => {
    for (const t of themes) {
      expect(Object.values(t.espaces).every((v) => v % 4 === 0)).toBe(true);
    }
  });

  test('durées et courbe de la charte', () => {
    expect(THEMES.clair.mouvement).toEqual({ rapide: 120, duree: 200, lente: 320, courbe: charte['courbe-tableau'] });
  });

  test("ombre de la charte en clair, écrite pour React Native (rgba) ; filet en sombre", () => {
    expect(THEMES.clair.ombre.boxShadow).toMatch(/^0 1px 2px rgba\(23, 57, 92, 0\.06\), 0 8px 24px rgba\(23, 57, 92, 0\.08\)$/);
    expect(THEMES.sombre.ombre.boxShadow).toBeUndefined();
    expect(THEMES.sombre.ombre.borderWidth).toBe(1);
  });

  test('un fond de pastille pour chaque statut', () => {
    for (const t of themes) expect(Object.keys(t.fondsStatuts).sort()).toEqual(Object.keys(t.statuts).sort());
  });
});

describe('Icônes Lucide', () => {
  test('chaque nom donne un composant', () => {
    for (const [nom, composant] of Object.entries(ICONES)) {
      expect([nom, typeof composant === 'function' || typeof composant === 'object']).toEqual([nom, true]);
    }
  });
});

describe('Lisibilité (4,5:1)', () => {
  test.each(themes.map((t) => [t.id, t]))('pastilles d’état, thème %s', (_, theme) => {
    for (const statut of STATUTS) {
      const { texte, fond } = tonPastille(theme, statut);
      expect([statut, contraste(texte, fond) >= 4.5]).toEqual([statut, true]);
    }
  });

  test.each(themes.map((t) => [t.id, t]))('bouton principal et texte sur les cartes, thème %s', (_, theme) => {
    const { fond, texte } = couleursBouton(theme, 'principal');
    expect(contraste(texte, fond)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(couleursBouton(theme, 'discret').texte, theme.couleurs.cellule)).toBeGreaterThanOrEqual(4.5);
  });
});
