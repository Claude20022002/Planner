// Rôle : aucune bande de couleur sur un seul côté (avenant 4, M9). Un filet d'un pixel ou un hairline de contour reste permis.
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');

const marcher = (dossier, fichiers = []) => {
  for (const nom of fs.readdirSync(dossier)) {
    const chemin = path.join(dossier, nom);
    if (fs.statSync(chemin).isDirectory()) marcher(chemin, fichiers);
    else if (/\.(js|jsx)$/.test(nom)) fichiers.push(chemin);
  }
  return fichiers;
};

const sansCommentaires = (texte) => texte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** Largeurs de bord gauche ou droit supérieures à 1 px, en style ou en classe. */
const fautesDe = (texte) => {
  const source = sansCommentaires(texte);
  const fautes = [];
  for (const m of source.matchAll(/border(Left|Right)Width\s*:\s*([^,}\n]+)/g)) {
    const valeur = m[2].trim();
    if (valeur === 'StyleSheet.hairlineWidth') continue;
    if (/^\d+(?:\.\d+)?$/.test(valeur) && Number(valeur) <= 1) continue;
    fautes.push(`border${m[1]}Width: ${valeur}`);
  }
  for (const m of source.matchAll(/\bborder-[lr]-(?:[2-9]\b|\[\s*(?:[2-9]|\d{2,})\s*px\s*\])/g)) {
    fautes.push(m[0]);
  }
  if (/w-1 self-stretch/.test(source)) fautes.push('barre étroite collée au bord');
  return fautes;
};

test('aucune bande latérale de plus d’un pixel dans mobile/src', () => {
  const trouvailles = [];
  for (const fichier of marcher(SRC)) {
    const fautes = fautesDe(fs.readFileSync(fichier, 'utf8'));
    if (fautes.length) trouvailles.push(`${path.relative(SRC, fichier)} : ${fautes.join(', ')}`);
  }
  expect(trouvailles).toEqual([]);
});

test('une bande qui revient est refusée', () => {
  expect(fautesDe('style={{ borderLeftWidth: 4, borderLeftColor: couleur }}')).toEqual(['borderLeftWidth: 4']);
  expect(fautesDe('className="border-l-2 border-accent"')).toEqual(['border-l-2']);
  expect(fautesDe('<View className="w-1 self-stretch" style={{ backgroundColor: couleur }} />')).toEqual(['barre étroite collée au bord']);
  expect(fautesDe('borderLeftWidth: StyleSheet.hairlineWidth')).toEqual([]);
  expect(fautesDe('className="border-l border-filet"')).toEqual([]);
});
