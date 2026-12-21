// Rôle : régression du lot 12 (plan mob-ab-c-lot-12-echelle.md) : 1 rem = 16 px, tailles de texte tirées de la charte,
// aucune classe de taille ou de pas hors de l'échelle dans src/. NativeWind ignore sans bruit une classe inconnue (text-xl, text-4xl) :
// seul ce test la voit.
import fs from 'fs';
import path from 'path';

const charte = require('../../shared/charte/jetons.json');
const { PAS_PERMIS, TAILLES_TEXTE, horsEchelle } = require('../echelle');
const configuration = require('../tailwind.config');

const RACINE = path.join(__dirname, '..');
const SRC = path.join(RACINE, 'src');

const fichiers = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const chemin = path.join(dossier, e.name);
  if (e.isDirectory()) return fichiers(chemin);
  return /\.jsx?$/.test(e.name) ? [chemin] : [];
});

const trouver = (texte) => texte.split('\n').flatMap((ligne, i) => (
  /^\s*(\/\/|\*|\/\*)/.test(ligne) ? [] : horsEchelle(ligne).map((classe) => `${i + 1} ${classe}`)
));

describe('échelle du téléphone', () => {
  it('NativeWind compte 1 rem = 16 px', () => {
    const metro = fs.readFileSync(path.join(RACINE, 'metro.config.js'), 'utf8');
    expect(metro).toMatch(/withNativeWind\(config,\s*\{[^}]*inlineRem:\s*16\b/);
  });

  it('chaque taille de texte vaut son jeton de la charte, et il n’y en a pas d’autre', () => {
    const typo = charte.familles.typographie;
    expect(TAILLES_TEXTE.xs).toMatchObject({ jeton: 'texte-mini', px: 12 });
    expect(TAILLES_TEXTE.base).toMatchObject({ jeton: 'texte', px: 17, interligne: 26 });
    expect(TAILLES_TEXTE['5xl']).toMatchObject({ jeton: 'titre-moyen', px: 40, interligne: 42 });
    for (const { jeton, px } of Object.values(TAILLES_TEXTE)) {
      expect(typo[jeton].valeur).toContain(`${px / 16}rem`);
    }
    const tailles = configuration.theme.fontSize;
    expect(Object.keys(tailles).sort()).toEqual(['2xl', '3xl', '5xl', 'base', 'lg', 'sm', 'xs']);
    expect(tailles.sm).toEqual(['14px', { lineHeight: '21px' }]);
    expect(tailles['2xl']).toEqual(['22px', { lineHeight: '29px' }]);
  });

  it('les pas permis sont ceux des jetons espace-* (4, 8, 12, 16, 24, 40, 64 px)', () => {
    expect(PAS_PERMIS).toEqual(['0', 'px', '1', '2', '3', '4', '6', '10', '16']);
  });

  it('reconnaît une classe hors échelle, et laisse passer les autres', () => {
    expect(trouver('className="p-2.5 -mt-5 gap-x-8 space-y-1.5 text-xl text-4xl text-[11px] p-[10px]"')).toHaveLength(8);
    expect(trouver('className="p-4 -mt-1 mt-px gap-x-3 min-h-12 w-10 top-2 end-0.5 text-base text-lettre text-center"')).toEqual([]);
  });

  it('aucun fichier de src/ n’en contient', () => {
    const fautes = fichiers(SRC).flatMap((f) => trouver(fs.readFileSync(f, 'utf8')).map((x) => `${path.relative(SRC, f)}:${x}`));
    expect(fautes).toEqual([]);
  });
});
