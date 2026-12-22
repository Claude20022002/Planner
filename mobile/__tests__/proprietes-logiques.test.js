// Rôle : régression du lot 3 de l'audit MOB-15 (RI-41) : aucune classe ne fixe la gauche ou la droite, l'écran se retourne seul en arabe.
// `text-end`, `text-start`, `border-s` et `border-e` sont refusées aussi : NativeWind 4 ignore les deux premières et rend les deux autres
// en `borderLeftWidth` ou `borderRightWidth`. À leur place : `items-end` sur la vue qui contient le texte, `borderStartWidth` dans `style`.
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const CLASSE = /(?<![\w./-])-?(?:(?:ml|mr|pl|pr|left|right)-(?:\d[\d./]*|px|auto|full|\[[^\]]+\])|text-(?:left|right|start|end)|border-[lrse](?:-[\w/]+)?|rounded-(?:[lrse]|tl|tr|bl|br|ss|se|es|ee)(?:-\w+)?)(?![\w-])/g;

const fichiers = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const chemin = path.join(dossier, e.name);
  if (e.isDirectory()) return fichiers(chemin);
  return /\.jsx?$/.test(e.name) ? [chemin] : [];
});

const trouver = (texte) => texte.split('\n').flatMap((ligne, i) => (
  /^\s*(\/\/|\*|\/\*)/.test(ligne) ? [] : [...ligne.matchAll(CLASSE)].map((m) => `${i + 1} ${m[0]}`)
));

describe('propriétés logiques', () => {
  it('reconnaît une classe physique, et laisse passer les logiques', () => {
    expect(trouver('className="-ml-3 pr-1 left-0 right-1.5 text-right border-l rounded-tl-carte ml-auto"')).toHaveLength(8);
    expect(trouver('className="text-end border-s border-e-2"')).toHaveLength(3);
    expect(trouver('className="-ms-3 pe-1 start-0 end-1.5 items-end border border-filet ms-auto rounded-carte"')).toEqual([]);
  });

  it('aucun fichier de src/ n’en contient', () => {
    const fautes = fichiers(SRC).flatMap((f) => trouver(fs.readFileSync(f, 'utf8')).map((x) => `${path.relative(SRC, f)}:${x}`));
    expect(fautes).toEqual([]);
  });

  it('aucun style ne pose une marge de côté physique', () => {
    const fautes = fichiers(SRC).flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').flatMap((ligne, i) => {
      const cotes = [...ligne.matchAll(/\b(marginLeft|marginRight|paddingLeft|paddingRight)\s*:/g)].map((m) => m[1]);
      return cotes.map((c) => `${path.relative(SRC, f)}:${i + 1} ${c}`);
    }));
    expect(fautes).toEqual([]);
  });
});
