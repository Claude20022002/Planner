// Rôle : passe le thème courant (tiré de la charte) à NativeWind et à React Native Paper : une seule source de valeurs (avenant 2, § 4 bis).

/** Correspondance des variables de Tailwind (tailwind.config.js) et des clés du thème (theme.js) */
export const VARIABLES = {
  fond: 'fond', cellule: 'cellule', filet: 'filet', bord: 'bord', lettre: 'lettre', 'lettre-attenuee': 'lettreAttenuee',
  cadre: 'cadre', accent: 'accent', 'sur-accent': 'surAccent', 'en-cours': 'enCours', reporte: 'reporte', annule: 'annule',
};

/** « #RRGGBB » → « R G B », la forme que lit `rgb(var(--x) / <alpha-value>)` ; null si la couleur n'est pas lisible */
export const versCanaux = (hexa) => {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hexa ?? '').trim());
  return m ? m.slice(1).map((h) => parseInt(h, 16)).join(' ') : null;
};

/** Variables CSS de NativeWind pour les couleurs d'un thème ; une couleur illisible est omise */
export const variablesTailwind = (couleurs) => Object.fromEntries(
  Object.entries(VARIABLES)
    .map(([nom, cle]) => [`--${nom}`, versCanaux(couleurs[cle])])
    .filter(([, valeur]) => valeur),
);

/** Polices de la charte pour chaque style de Paper : gras pour les titres, texte pour le reste */
const policePour = (variante, polices) => (/^(display|headline|title)/.test(variante) ? polices.panneauGras : polices.texte);

/**
 * Thème de Paper (MD3) fait du thème courant : action, fonds, texte, bords, erreur, polices.
 * `base` : MD3LightTheme ou MD3DarkTheme de Paper (passé en paramètre pour être testé seul).
 */
export const themePaper = (theme, base) => {
  const c = theme.couleurs;
  const fonts = Object.fromEntries(Object.entries(base.fonts).map(([variante, style]) => [variante, { ...style, fontFamily: policePour(variante, theme.polices) }]));
  return {
    ...base,
    dark: theme.sombre,
    fonts,
    colors: {
      ...base.colors,
      primary: c.accent, onPrimary: c.surAccent,
      background: c.fond, onBackground: c.lettre,
      surface: c.cellule, onSurface: c.lettre, surfaceVariant: c.cellule, onSurfaceVariant: c.lettreAttenuee,
      outline: c.bord, outlineVariant: c.filet,
      error: c.annule,
    },
  };
};
