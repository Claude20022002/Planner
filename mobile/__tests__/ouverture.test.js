// Rôle : minutage, ressorts et règles de l'ouverture animée (avenant 1 du plan MOB-ab-c) ; aucun nom d'école dans le code.
import fs from 'fs';
import path from 'path';
import { AMPLEURS, RESSORTS, TEMPS, TOURS, doitJouer, planFinal } from '../src/intro/sequence';
import { PAGES, dimensions } from '../src/intro/horloge';

const dossier = path.join(__dirname, '..', 'src', 'intro');

/** Position d'un ressort de 0 vers 1 après `ms` (même modèle masse-ressort-amortisseur que Reanimated) */
const ressort = ({ damping, stiffness, mass }, ms) => {
  let x = 0;
  let v = 0;
  const pas = 0.0005;
  for (let t = 0; t < ms / 1000; t += pas) {
    v += ((-stiffness * (x - 1) - damping * v) / mass) * pas;
    x += v * pas;
  }
  return x;
};

describe('minutage de l\'ouverture', () => {
  test('dure 2,4 s au plus (exception à RI-22, 9 déc. : 1,8 s, portée à 2,4 s après l\'essai sur téléphone)', () => {
    expect(TEMPS.total).toBeLessThanOrEqual(2400);
    expect(TEMPS.sortie + TEMPS.dureeSortie).toBeLessThanOrEqual(TEMPS.total);
  });

  test('les temps se suivent : pages, aiguilles, pop, fondu, sortie', () => {
    expect((PAGES.length - 1) * TEMPS.pas).toBeLessThan(TEMPS.aiguilles);
    expect(TEMPS.aiguilles).toBeLessThan(TEMPS.pop);
    expect(TEMPS.pop + TEMPS.dureePop).toBeLessThanOrEqual(TEMPS.fondu);
    expect(TEMPS.fondu + TEMPS.dureeFondu).toBeLessThanOrEqual(TEMPS.sortie);
  });

  test('les pages sont à plat avant le fondu (moins de 1°)', () => {
    const derniere = TEMPS.fondu - (PAGES.length - 1) * TEMPS.pas;
    expect(Math.abs(1 - ressort(RESSORTS.page, derniere)) * 180).toBeLessThan(1);
  });

  test('les aiguilles dépassent l\'heure du logo, puis s\'y posent avant la sortie (moins de 2°)', () => {
    const tour = Math.abs(TOURS.minutes);
    let depassement = 0;
    for (let ms = 0; ms <= TEMPS.sortie - TEMPS.aiguilles; ms += 20) depassement = Math.max(depassement, ressort(RESSORTS.aiguilles, ms) - 1);
    expect(depassement * tour).toBeGreaterThan(10); // un rebond visible : le côté « vraie montre »
    expect(Math.abs(1 - ressort(RESSORTS.aiguilles, TEMPS.sortie - TEMPS.aiguilles)) * tour).toBeLessThan(2);
  });

  test('le logo de l\'école est posé avant la sortie, sans partir de rien', () => {
    expect(Math.abs(1 - ressort(RESSORTS.ecole, TEMPS.sortie - TEMPS.fondu))).toBeLessThan(0.02);
    expect(AMPLEURS.departEcole).toBeGreaterThanOrEqual(0.9);
  });
});

describe('règles de lecture', () => {
  test('ne joue qu\'une fois par lancement', () => {
    expect(doitJouer({ dejaJouee: false, reduire: false })).toBe(true);
    expect(doitJouer({ dejaJouee: true, reduire: false })).toBe(false);
  });

  test('ne joue pas quand le téléphone réduit les animations (RI-22)', () => {
    expect(doitJouer({ dejaJouee: false, reduire: true })).toBe(false);
  });

  test('l\'école si son logo est chargé à temps ou si son nom est connu, sinon Planner seul', () => {
    expect(planFinal({ logoPret: true })).toBe('ecole');
    expect(planFinal({ logoPret: false })).toBe('planner');
    expect(planFinal({ logoPret: false, nom: 'École d\'essai' })).toBe('ecole');
  });

  test('l\'école garde plus de temps à l\'écran que Planner (essai du 9 déc. : « l\'école n\'apparaît pas assez »)', () => {
    const planner = TEMPS.fondu;
    const ecole = TEMPS.total - TEMPS.fondu;
    expect(ecole).toBeGreaterThan(planner);
  });
});

describe('logo Planner', () => {
  test('quatre pages, deux de chaque côté du dos du livre', () => {
    expect(PAGES).toHaveLength(4);
    expect(PAGES.filter((p) => p.miroir)).toHaveLength(2);
  });

  test('le dos et l\'axe des aiguilles sont à la bonne place pour toute largeur', () => {
    const d = dimensions(232);
    expect(d.hauteur).toBeCloseTo((232 * 1007) / 1276, 5);
    expect(d.dos).toBeCloseTo(d.largeur / 2, 0);
    expect(d.axeX).toBeCloseTo(d.dos, 5);
  });
});

describe('neutralité', () => {
  test('aucun nom d\'école ni couleur en dur dans l\'ouverture', () => {
    for (const fichier of fs.readdirSync(dossier)) {
      const texte = fs.readFileSync(path.join(dossier, fichier), 'utf8');
      expect(texte).not.toMatch(/HESTIM/i);
      expect(texte).not.toMatch(/#[0-9A-Fa-f]{6}\b/);
    }
  });

  test('l\'ancienne animation d\'une seule école a disparu', () => {
    expect(fs.existsSync(path.join(dossier, 'IntroLogo.jsx'))).toBe(false);
  });
});
