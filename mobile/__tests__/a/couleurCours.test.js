/**
 * Couleur d'un cours (A21 ; réponse de Whissy du 12 déc. : une couleur par cours) : stable pour un
 * même code, prise parmi les couleurs de ligne de la charte (jamais une couleur de statut), et
 * 3:1 au moins sur la surface des cartes, en clair comme en sombre. Codes fictifs.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { contraste } from '../../../shared/couleurs.js';
import { lignes } from '../../../shared/charte/index.js';
import { THEMES } from '../../src/theme';
import { couleurCours, fondCours } from '../../src/a/couleurCours';

const CODES = ['ALG1', 'ANG', 'ML', 'NOSQL', 'CRYPTO', 'TLC', 'MATHIA', 'PIC', 'SSI', 'DS', ''];

test('même code, même couleur ; en clair, une couleur de ligne de la charte', () => {
  const permises = Object.values(lignes).map((c) => c.toUpperCase());
  for (const code of CODES) {
    expect(couleurCours(code, THEMES.clair)).toBe(couleurCours(code, THEMES.clair));
    expect(permises).toContain(couleurCours(code, THEMES.clair).toUpperCase());
  }
});

test('3:1 au moins sur la surface des cartes, en clair et en sombre', () => {
  for (const theme of [THEMES.clair, THEMES.sombre]) {
    for (const code of CODES) expect(contraste(couleurCours(code, theme), theme.couleurs.cellule)).toBeGreaterThanOrEqual(3);
  }
});

test('le carré d’initiales garde le texte lisible sur la teinte du cours', () => {
  for (const theme of [THEMES.clair, THEMES.sombre]) {
    for (const code of CODES) expect(contraste(theme.couleurs.lettre, fondCours(code, theme))).toBeGreaterThanOrEqual(4.5);
  }
});
