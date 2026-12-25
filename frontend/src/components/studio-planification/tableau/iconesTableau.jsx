/**
 * Icônes du tableau du jour (EDT-09 P1) : de petits SVG en trait, sans composant MUI (leçon des mesures d'E2 : un
 * `SvgIcon` par case coûte au rendu). Toujours décoratives (`aria-hidden`) : le mot qui les suit porte le sens (RI-20).
 */

const Trait = ({ children }) => (
  <svg className="tdj-icone" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" focusable="false"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

/** Coche : « Libre », séance réalisée. */
export const IconeCoche = () => <Trait><path d="M3 8.5l3 3 7-7" /></Trait>;

/** Point d'exclamation : « Possible, mais… », « À vérifier ». */
export const IconeAttention = () => <Trait><path d="M8 2.5v7" /><path d="M8 13.2v.3" /></Trait>;

/** Croix : « Impossible », « En conflit ». */
export const IconeCroix = () => <Trait><path d="M4 4l8 8M12 4l-8 8" /></Trait>;

/** Cadenas : séance verrouillée. */
export const IconeCadenas = () => <Trait><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></Trait>;

/** Cercle barré : hors de la portée du compte. */
export const IconeInterdit = () => <Trait><circle cx="8" cy="8" r="5.5" /><path d="M4.2 11.8l7.6-7.6" /></Trait>;

/** Sablier : vérification en cours, séance reportée. */
export const IconeSablier = () => <Trait><path d="M4 2.5h8M4 13.5h8M5 2.5c0 3 6 4 6 5.5S5 10.5 5 13.5M11 2.5c0 3-6 4-6 5.5s6 2.5 6 5.5" /></Trait>;

/** Crayon : séance modifiée, pas encore appliquée. */
export const IconeCrayon = () => <Trait><path d="M10.5 3l2.5 2.5L6 12.5 3 13l.5-3z" /></Trait>;

/** Tiret : case qui n'est pas une cible (« Pas sur cette ligne »). */
export const IconeTiret = () => <Trait><path d="M4 8h8" /></Trait>;

/** Cercle plein : la case où la séance est (« Actuel »). */
export const IconePoint = () => <Trait><circle cx="8" cy="8" r="3" fill="currentColor" /></Trait>;
