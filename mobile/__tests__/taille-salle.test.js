// Rôle : régression du lot 12 (chef, 13 déc.) : la salle de la vedette rétrécit pour que son mot le plus long tienne dans la carte, jamais sous 28 px.
import fs from 'fs';
import path from 'path';
import { AGRANDISSEMENT_SALLE, TAILLE_SALLE_MIN, interligneSalle, tailleSalle } from '../src/board/tailleSalle';
import { largeurLibelle } from '../src/navigation/barre';

describe('taille de la salle', () => {
  it('garde 40 px (text-5xl) quand le mot tient, et suit le réglage du téléphone jusqu’à 130 %', () => {
    expect(tailleSalle('G-Salle Polyvalente', 0)).toBe(40);
    expect(tailleSalle('G-Salle Polyvalente', 330, 1)).toBe(40);
    expect(tailleSalle('B12', 330, 2)).toBe(40 * AGRANDISSEMENT_SALLE);
    expect(tailleSalle('B12', 330, 0.85)).toBe(34);
  });

  it('à 320 dp et 200 %, réduit « Polyvalente » pour qu’il tienne sur sa ligne', () => {
    const largeur = 272;
    const taille = tailleSalle('G-Salle Polyvalente', largeur, 2);
    expect(taille).toBeLessThan(52);
    expect(largeurLibelle('Polyvalente', taille) * 1.04).toBeLessThanOrEqual(largeur);
  });

  it('ne descend jamais sous 28 px, même si le mot ne tient pas', () => {
    expect(TAILLE_SALLE_MIN).toBe(28);
    expect(tailleSalle('Amphithéâtre-Pasteur-Nord', 120, 1)).toBe(28);
  });

  it('garde l’interligne de text-5xl (42 px pour 40)', () => {
    expect(interligneSalle(40)).toBe(42);
    expect(interligneSalle(28)).toBe(29);
  });

  it('la vedette mesure sa largeur et applique cette taille, sans second agrandissement', () => {
    const vedette = fs.readFileSync(path.join(__dirname, '..', 'src', 'board', 'Spotlight.jsx'), 'utf8');
    expect(vedette).toMatch(/onLayout=\{\(e\) => setLargeurSalle\(e\.nativeEvent\.layout\.width\)\}/);
    expect(vedette).toMatch(/fontSize: taille, lineHeight: interligneSalle\(taille\) \}\} allowFontScaling=\{false\}/);
  });
});
