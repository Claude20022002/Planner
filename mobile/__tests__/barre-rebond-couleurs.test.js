// Rôle : rebond de l'icône de la barre (à la Facebook), heure à droite de la carte de séance et couleurs des lignes « À venir » (chef, 9 déc.).
import fs from 'fs';
import path from 'path';
import { REBOND, tailleRebond } from '../src/navigation/barre';
import { couleurType } from '../src/accueil/aVenir';
import { tokens } from '../../shared/tokens.js';

const lire = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'src', ...morceaux), 'utf8');

describe("rebond de l'icône", () => {
  test("l'icône s'enfonce sous le doigt, dépasse sa taille au sommet, puis revient à 1", () => {
    expect(tailleRebond('appui', false)).toBeLessThan(1);
    expect(tailleRebond('sommet', false)).toBeGreaterThan(1);
    expect(tailleRebond('repos', false)).toBe(1);
    // Rebond court : le geste entier reste vif
    expect(REBOND.dureeEnfonce + REBOND.dureeMontee).toBeLessThan(250);
  });

  test('aucun mouvement si le téléphone demande moins de mouvement', () => {
    for (const temps of ['appui', 'sommet', 'repos']) expect(tailleRebond(temps, true)).toBe(1);
  });

  test("la barre l'applique à l'icône, sans style-fonction sur le Pressable", () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).toMatch(/onPressIn=\{rebond\.enfoncer\}/);
    expect(barre).toMatch(/onPressOut=\{rebond\.relacher\}/);
    expect(barre).not.toMatch(/style=\{\s*\(\s*\{\s*pressed/);
  });

  test("la pastille et l'icône ne passent pas par Animated.View : NativeWind perdait leur style fixe (icône active invisible, essai du 9 déc.)", () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).not.toMatch(/<Animated\.View/);
    expect(barre).toMatch(/Animated\.createAnimatedComponent\(View\)/);
  });
});

describe('carte de séance du Planning', () => {
  test("l'heure est à droite : écrite après le cours, le lieu et l'enseignant (chef, 9 déc.)", () => {
    const carte = lire('semaine', 'CarteSeance.jsx');
    const corps = carte.slice(carte.indexOf('return ('));
    // Le texte affiché (« >{heure(s.startLabel »), pas l'étiquette d'accessibilité qui cite aussi l'heure
    const heure = corps.indexOf('>{heure(s.startLabel');
    expect(heure).toBeGreaterThan(corps.indexOf('{s.course}'));
    expect(heure).toBeGreaterThan(corps.indexOf('s.teacher ? <Ligne'));
  });
});

describe('couleurs de « À venir »', () => {
  test('une couleur de ligne de la charte par type, jamais une couleur de statut', () => {
    const types = ['examen', 'evenement', 'ferie', 'vacances', 'stage', 'ramadan', 'autre'];
    for (const type of types) expect(tokens.lines).toContain(couleurType(type));
    expect(new Set(['examen', 'evenement', 'ferie', 'vacances', 'stage'].map(couleurType)).size).toBe(5);
    expect(couleurType('inconnu')).toBe(couleurType('autre'));
  });
});
