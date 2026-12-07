import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../theme';
import Icone from './Icone';
import { courbe } from './mouvement';

const MARGE = 4;

/**
 * Boutons groupés en pilule (étude du style, § 5.2), à la place des boîtes du Compte et des vues de
 * la Semaine. Parts égales ; la pilule active glisse d'une option à l'autre en 200 ms.
 * `role` : `radio` (un réglage) ou `tab` (une vue). options : [{ valeur, libelle, icone? }].
 */
export default function Choix({ options, valeur, changer, role = 'radio', accessibilityLabel, style }) {
  const { couleurs, mouvement } = useTheme();
  const styles = useStyles();
  const reduire = useReducedMotion();
  const [largeur, setLargeur] = useState(0);
  const rang = Math.max(0, options.findIndex((o) => o.valeur === valeur));
  const part = largeur > 0 ? (largeur - MARGE * 2) / options.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    const cible = rang * part;
    x.value = reduire || !part ? cible : withTiming(cible, { duration: mouvement.duree, easing: courbe });
  }, [rang, part, reduire, mouvement.duree, x]);

  const glissiere = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={[styles.piste, style]}
      onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
      accessibilityRole={role === 'tab' ? 'tablist' : 'radiogroup'}
      accessibilityLabel={accessibilityLabel}
    >
      {part ? <Animated.View style={[styles.active, { width: part }, glissiere]} /> : null}
      {options.map((o) => {
        const actif = o.valeur === valeur;
        const couleur = actif ? couleurs.surAccent : couleurs.lettreAttenuee;
        return (
          <Pressable
            key={o.valeur}
            onPress={() => changer(o.valeur)}
            style={styles.option}
            hitSlop={{ top: MARGE, bottom: MARGE }}
            accessibilityRole={role}
            accessibilityState={role === 'tab' ? { selected: actif } : { checked: actif }}
          >
            {o.icone ? <Icone nom={o.icone} taille={18} couleur={couleur} /> : null}
            <Text style={[styles.texte, { color: couleur }, actif && styles.texteActif]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {o.libelle}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  piste: { flexDirection: 'row', padding: MARGE, borderRadius: t.rayons.pilule, backgroundColor: t.couleurs.cellule, ...(t.sombre ? null : { borderWidth: 1, borderColor: t.couleurs.filet }) },
  active: { position: 'absolute', top: MARGE, bottom: MARGE, left: MARGE, borderRadius: t.rayons.pilule, backgroundColor: t.couleurs.accent },
  option: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: CIBLE_TACTILE - MARGE * 2, paddingHorizontal: t.espaces.petit },
  texte: { fontFamily: t.polices.texte, fontSize: t.texte.petit },
  texteActif: { fontFamily: t.polices.texteGras },
}));
