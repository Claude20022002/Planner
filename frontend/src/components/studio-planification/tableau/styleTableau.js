/**
 * Feuille de style unique du tableau du jour (EDT-09 P1, plan § 4.4), posée une fois sur la racine. Les cases et les
 * cartes sont de simples éléments à classes `tdj-*` et attributs `data-*`, sans `sx` à elles : c'est ce qui coûtait
 * au rendu d'E2. Une rangée a sa propre grille (`--tdj-colonnes`), sans `subgrid`, pour que `content-visibility`
 * saute les rangées hors de l'écran. Le zoom est la variable `--tdj-zoom`. Propriétés logiques : miroir en arabe.
 */
import { alpha } from '@mui/material/styles';
import { couleurVerdict } from '../couleursVerdict.js';

export const VERDICTS = ['possible', 'possible_mais', 'impossible', 'actuel', 'calcul'];

/** Zoom du tableau : 75 %, 100 % ou 125 % (plan, § 1). */
export const ZOOM = { min: 0.75, max: 1.25, pas: 0.25, defaut: 1 };

/** Zoom ramené dans ses bornes (100 % si la valeur n'est pas un nombre). */
export const zoomBorne = (z) => Math.min(ZOOM.max, Math.max(ZOOM.min, Number(z) || ZOOM.defaut));

/** Largeurs, en rem à 100 % : colonne des ressources, puis chaque créneau. */
export const LARGEURS = { entete: 12, colonne: 9 };

/** Gabarit des colonnes d'une rangée, pour `n` créneaux. */
export const gabaritColonnes = (n) =>
  `calc(${LARGEURS.entete}rem * var(--tdj-zoom)) repeat(${n}, minmax(calc(${LARGEURS.colonne}rem * var(--tdj-zoom)), 1fr))`;

const hachure = (c) => `repeating-linear-gradient(45deg, ${c} 0 3px, transparent 3px 8px)`;

const verdicts = (theme) => Object.fromEntries(VERDICTS.map((etat) => {
  const c = couleurVerdict(etat)(theme);
  return [`& .tdj-case[data-verdict="${etat}"]`, {
    backgroundColor: alpha(c, etat === 'calcul' ? 0.06 : 0.12),
    boxShadow: `inset 0 0 0 1px ${alpha(c, 0.55)}`,
    '& .tdj-verdict': { color: c },
  }];
}));

/** Le style de la racine du tableau, en fonction du thème (clair ou sombre). */
export const styleTableau = (theme) => {
  const filet = `1px solid ${theme.palette.divider}`;
  const fond = theme.palette.background.paper;
  return {
    '--tdj-zoom': 1,
    ...theme.typography.body2,
    fontSize: `calc(${theme.typography.body2.fontSize} * var(--tdj-zoom))`,
    minInlineSize: 0,
    '& .tdj-cache': {
      position: 'absolute', inlineSize: 1, blockSize: 1, padding: 0, margin: -1, overflow: 'hidden',
      clipPath: 'inset(50%)', whiteSpace: 'nowrap', border: 0,
    },
    '& .tdj-defile': {
      overflow: 'auto', maxBlockSize: '70vh', scrollPaddingBlockStart: '3rem',
      scrollPaddingInlineStart: `calc(${LARGEURS.entete}rem * var(--tdj-zoom))`,
    },
    '& .tdj-ligne, & .tdj-entetes': { display: 'grid', gridTemplateColumns: 'var(--tdj-colonnes)', borderBlockEnd: filet, minInlineSize: 'max-content' },
    '& .tdj-ligne': { contentVisibility: 'auto', containIntrinsicSize: 'auto calc(4rem * var(--tdj-zoom))' },
    '& .tdj-entetes': { position: 'sticky', insetBlockStart: 0, zIndex: 3, backgroundColor: fond, fontWeight: 600 },
    '& .tdj-entete-colonne': { padding: '0.5em', textAlign: 'start', whiteSpace: 'nowrap', borderInlineEnd: filet },
    '& .tdj-entete-ligne, & .tdj-coin': {
      position: 'sticky', insetInlineStart: 0, zIndex: 2, backgroundColor: fond, borderInlineEnd: filet,
      padding: '0.5em', paddingInlineStart: 'calc(0.5em + var(--tdj-retrait, 0) * 1em)', overflowWrap: 'anywhere',
    },
    '& .tdj-section': { display: 'grid', borderBlockEnd: filet, backgroundColor: theme.palette.action.hover },
    '& .tdj-section > [role="rowheader"]': {
      position: 'sticky', insetInlineStart: 0, padding: '0.375em 0.5em', fontWeight: 600, gridColumn: '1 / -1',
    },
    '& .tdj-case': {
      display: 'grid', gap: '0.25em', alignContent: 'start', padding: '0.25em', borderInlineEnd: filet,
      minBlockSize: 'calc(3.5rem * var(--tdj-zoom))', minInlineSize: 0,
    },
    '& .tdj-case[data-pris]': { backgroundImage: hachure(alpha(theme.palette.text.secondary, 0.14)) },
    '& .tdj-pris, & .tdj-plus, & .tdj-details, & .tdj-effectif, & .tdj-marque': { color: theme.palette.text.secondary, fontSize: '0.86em' },
    '& .tdj-marque, & .tdj-verdict': { display: 'inline-flex', alignItems: 'center', gap: '0.25em' },
    '& .tdj-carte': {
      display: 'grid', gap: '0.125em', padding: '0.25em 0.375em', minBlockSize: 24, minInlineSize: 0, textAlign: 'start',
      border: filet, borderInlineStart: '4px solid var(--tdj-filet)', borderRadius: theme.shape.borderRadius, backgroundColor: fond,
    },
    '& .tdj-carte[data-hors-portee]': { borderStyle: 'dashed', borderInlineStartStyle: 'solid' },
    // Place gardée en haut, en fin de ligne, pour l'épingle « Verrouiller » d'E5 (au survol et au focus), qui n'est pas de P1
    '& .tdj-module': { paddingInlineEnd: '1.25em', fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
    '& .tdj-details': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    ...verdicts(theme),
    '& .tdj-verdict': { fontWeight: 600, fontSize: '0.86em' },
    '& .tdj-case[data-verdict="actuel"] .tdj-carte': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
    '& .tdj-enveloppe': { position: 'relative' },
    // Focus itinérant : un contour net, au-dessus des cases voisines (WCAG 2.4.7, 2.4.11)
    '& .tdj-case:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2, position: 'relative', zIndex: 1 },
    '& [role="grid"]:not([aria-readonly]) .tdj-carte:not([data-hors-portee])': { cursor: 'grab', touchAction: 'manipulation' },
    '& .tdj-bulle, & .tdj-pastille': {
      insetBlockStart: 0, left: 0, maxInlineSize: '18rem', padding: '0.375em 0.5em', pointerEvents: 'none',
      backgroundColor: fond, color: theme.palette.text.primary, border: filet, borderRadius: theme.shape.borderRadius, boxShadow: theme.shadows[4],
    },
    // Coordonnées physiques (getBoundingClientRect) : `left` voulu, y compris en arabe
    '& .tdj-bulle': { position: 'absolute', zIndex: 4 },
    '& .tdj-pastille': { position: 'fixed', zIndex: theme.zIndex.tooltip, fontWeight: 600 },
    '& .tdj-case[data-verdict="horsLigne"]': { backgroundImage: hachure(alpha(theme.palette.text.disabled, 0.18)) },
    // Couleurs forcées (Windows contraste élevé) : la teinte disparaît, le contour et le mot restent
    '@media (forced-colors: active)': {
      '& .tdj-carte': { borderInlineStartColor: 'CanvasText' },
      '& .tdj-case[data-verdict]': { outline: '1px solid CanvasText', outlineOffset: -2 },
    },
  };
};
