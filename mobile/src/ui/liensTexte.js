// Rôle : séparer le texte des adresses HTTP(S) et donner le nom du site à afficher.

const CANDIDAT = /(^|[\s(\[{<"'«“‘])(https?:\/\/[^\s<>"'«»“”‘’]+)/gi;
const AUTORITE = /^(https?:\/\/)([^/?#]+)(?:[/?#]|$)/;
const HOTE = /^(?:[\p{L}\p{N}.-]+|\[[\da-f:.]+\])(?::\d{1,5})?$/iu;

function sansPonctuation(candidat) {
  let adresse = candidat.replace(/[.,،]+$/, '');
  const ouvrantes = (adresse.match(/\(/g) ?? []).length;
  let fermantes = (adresse.match(/\)/g) ?? []).length;
  while (adresse.endsWith(')') && fermantes > ouvrantes) {
    adresse = adresse.slice(0, -1).replace(/[.,،]+$/, '');
    fermantes -= 1;
  }
  return adresse;
}

function lireLien(candidat) {
  const adresse = sansPonctuation(candidat).replace(/^https?:/i, (schema) => schema.toLowerCase());
  const autorite = adresse.match(AUTORITE);
  if (!autorite || /[\\\p{Cc}]/u.test(adresse)) return null;
  const hote = autorite[2].split('@').at(-1);
  if (!HOTE.test(hote)) return null;
  try {
    // Lire le seul hôte : l'implémentation native de URL peut inclure le chemin s'il contient un @.
    const url = new URL(autorite[1] + hote);
    const site = (hote.match(/^\[[^\]]+\]/)?.[0] ?? url.hostname).toLowerCase().replace(/^www\./, '');
    return site ? { adresse, site } : null;
  } catch {
    return null;
  }
}

/** Segments dans l'ordre du texte, y compris les espaces et la ponctuation hors des liens. */
export function decouperLiens(texte) {
  const segments = [];
  let debut = 0;
  for (const { 1: bord, 2: candidat, index } of texte.matchAll(CANDIDAT)) {
    const lien = lireLien(candidat);
    if (!lien) continue;
    const position = index + bord.length;
    if (position > debut) segments.push({ texte: texte.slice(debut, position) });
    segments.push(lien);
    debut = position + lien.adresse.length;
  }
  if (debut < texte.length) segments.push({ texte: texte.slice(debut) });
  return segments;
}
