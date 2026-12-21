// Rôle : échelle de texte et d'espaces du téléphone, tirée de la charte (lot 12, plan mob-ab-c-lot-12-echelle.md) ; lue par tailwind.config.js et par le test de l'échelle.
const charte = require('../shared/charte/jetons.json');

const typo = charte.familles.typographie;
const espaces = charte.familles.espaces;

/** 1 rem = 16 px : la valeur passée à NativeWind dans metro.config.js (inlineRem). */
const PX_PAR_REM = 16;

const enPx = (rem) => parseFloat(rem) * PX_PAR_REM;
// Un jeton du site en clamp(min, idéal, max) : le téléphone prend sa borne haute (40 px pour titre-moyen)
const borneHaute = (valeur) => /,\s*([\d.]+rem)\s*\)\s*$/.exec(valeur)?.[1] ?? valeur;

const INTERLIGNE_TEXTE = parseFloat(typo['interligne-texte'].valeur);
const INTERLIGNE_TITRE = parseFloat(typo['interligne-titre'].valeur);
// Titres de 22 et 28 px : la charte n'a pas d'interligne pour eux ; 1,3 est la réponse du chef du 13 déc. (plan, question 2)
const INTERLIGNE_TITRE_TELEPHONE = 1.3;

const SOURCES = {
  xs: ['texte-mini', INTERLIGNE_TEXTE],
  sm: ['texte-petit', INTERLIGNE_TEXTE],
  base: ['texte', INTERLIGNE_TEXTE],
  lg: ['titre-gestion-petit', INTERLIGNE_TEXTE],
  '2xl': ['titre-gestion-moyen', INTERLIGNE_TITRE_TELEPHONE],
  '3xl': ['titre-gestion-grand', INTERLIGNE_TITRE_TELEPHONE],
  '5xl': ['titre-moyen', INTERLIGNE_TITRE],
};

/** Classe de taille (text-xs…) → jeton, taille et interligne en px ; aucune autre classe de taille n'existe. */
const TAILLES_TEXTE = Object.fromEntries(Object.entries(SOURCES).map(([classe, [jeton, interligne]]) => {
  const px = enPx(borneHaute(typo[jeton].valeur));
  return [classe, { jeton, px, interligne: Math.round(px * interligne) }];
}));

/** theme.fontSize de Tailwind, tiré de TAILLES_TEXTE. */
const tailleTailwind = () => Object.fromEntries(Object.entries(TAILLES_TEXTE).map(([classe, { px, interligne }]) => (
  [classe, [`${px}px`, { lineHeight: `${interligne}px` }]]
)));

/** Pas permis (unités de Tailwind, 1 = 4 px) : les jetons espace-* en rem, plus 0 et le filet px. */
const PAS_PERMIS = ['0', 'px', ...Object.entries(espaces)
  .filter(([nom, { valeur }]) => nom.startsWith('espace-') && /^[\d.]+rem$/.test(valeur))
  .map(([, { valeur }]) => String(parseFloat(valeur) * 4))];

const PREFIXES_PAS = 'space-x|space-y|gap-x|gap-y|gap|px|py|pt|pb|ps|pe|pl|pr|p|mx|my|mt|mb|ms|me|ml|mr|m';
const CLASSE_TAILLE = /(?<![\w./-])text-(xs|sm|base|lg|xl|\dxl|\[[\d.]+(?:px|rem)?\])(?![\w-])/g;
const CLASSE_PAS = new RegExp(`(?<![\\w./-])-?(?:${PREFIXES_PAS})-([\\d.]+|px|\\[[^\\]]+\\])(?![\\w.-])`, 'g');

/** Classes hors de l'échelle trouvées dans un texte (taille inconnue ou en crochets, pas hors de PAS_PERMIS). */
const horsEchelle = (texte) => [
  ...[...texte.matchAll(CLASSE_TAILLE)].filter((m) => !TAILLES_TEXTE[m[1]]).map((m) => m[0]),
  ...[...texte.matchAll(CLASSE_PAS)].filter((m) => !PAS_PERMIS.includes(m[1])).map((m) => m[0]),
];

module.exports = { PX_PAR_REM, TAILLES_TEXTE, PAS_PERMIS, tailleTailwind, horsEchelle };
