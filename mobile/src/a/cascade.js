import { Easing, withDelay, withTiming } from 'react-native-reanimated';
import { COURBE, DUREE, ESPACE } from './style';

/**
 * Entrée du fil en cascade légère (A23 du plan mob-version-a.md, § 4.4, décision de Whissy du
 * 10 déc. qui remplace « pas de cascade » du § 4.3) : chaque élément arrive en fondu avec une
 * montée de 8 dp, en `duree` (200 ms) sur la courbe de la charte, 40 ms après le précédent. Le
 * décalage s'arrête au 4e élément : la dernière entrée finit à 120 + 200 = 320 ms (`duree-lente`),
 * jamais plus, quel que soit le nombre de séances. Mouvement réduit : aucune animation (RI-22),
 * c'est à l'appelant de ne pas passer `entering`.
 */

export const PAS_CASCADE = 40;
const RANG_MAX = 3;
const COURBE_A = Easing.bezier(...COURBE);

/** Délai d'entrée d'un élément selon son rang dans le fil (règle pure) */
export const delaiCascade = (rang) => Math.min(Math.max(rang, 0), RANG_MAX) * PAS_CASCADE;

/** Animation d'entrée (Reanimated, `entering`) de l'élément de rang `rang` */
export const entreeCascade = (rang) => {
  const delai = delaiCascade(rang);
  const duree = DUREE.normale;
  const montee = ESPACE.s;
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: montee }] },
      animations: {
        opacity: withDelay(delai, withTiming(1, { duration: duree, easing: COURBE_A })),
        transform: [{ translateY: withDelay(delai, withTiming(0, { duration: duree, easing: COURBE_A })) }],
      },
    };
  };
};
