// Rôle : thème du renouveau. Il lit la préférence de mode de l'appareil (mobile/src/theme.js, jamais écrite
// ici) et l'apparence du téléphone, puis expose les jetons du renouveau et une fabrique de feuilles de styles.
import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { restaurerTheme } from '../theme';
import { THEME_PAR_DEFAUT, THEMES } from './jetons';

const PREFERENCE_PAR_DEFAUT = { mode: 'automatique' };
const ThemeContext = createContext({ theme: THEME_PAR_DEFAUT, mode: PREFERENCE_PAR_DEFAUT.mode });

/** Thème à montrer pour une préférence et l'apparence du téléphone ; apparence inconnue : le sombre */
export const themePour = (mode, schemaSysteme) => {
  const sombre = mode === 'automatique' ? schemaSysteme !== 'light' : mode === 'sombre';
  return THEMES[sombre ? 'sombre' : 'clair'];
};

export function ThemeRenouveau({ children }) {
  const schema = useColorScheme();
  const [mode, setMode] = useState(PREFERENCE_PAR_DEFAUT.mode);

  useEffect(() => {
    let vivant = true;
    restaurerTheme()
      .then((preference) => { if (vivant) setMode(preference.mode); })
      .catch(() => {});
    return () => { vivant = false; };
  }, []);

  const theme = themePour(mode, schema);
  const valeur = useMemo(() => ({ theme, mode }), [theme, mode]);
  return createElement(ThemeContext.Provider, { value: valeur }, children);
}

/** Thème courant du renouveau : couleurs, statuts, lignes */
export const useTheme = () => useContext(ThemeContext).theme;

/**
 * Impose un thème, quel que soit le mode choisi sur l'appareil : pour les écrans posés sur l'image de la
 * caméra, dont le fond est sombre dans les deux modes. Sous ce fournisseur, `useMode` rend « impose ».
 */
export function ThemeImpose({ theme = THEME_PAR_DEFAUT, children }) {
  const valeur = useMemo(() => ({ theme, mode: 'impose' }), [theme]);
  return createElement(ThemeContext.Provider, { value: valeur }, children);
}

/** Mode choisi sur l'appareil : automatique, clair ou sombre */
export const useMode = () => useContext(ThemeContext).mode;

/** Feuille de styles qui suit le thème : `const useStyles = creerStyles((t) => ({ … }))` ; une par thème */
export const creerStyles = (fabrique) => {
  const parTheme = new Map();
  return () => {
    const theme = useTheme();
    if (!parTheme.has(theme.id)) parTheme.set(theme.id, StyleSheet.create(fabrique(theme)));
    return parTheme.get(theme.id);
  };
};
