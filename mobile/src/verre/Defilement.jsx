// Rôle : contenu défilant d'une feuille : une fois en haut, le doigt qui descend entraîne la feuille au lieu du contenu (essai iPhone du 27 déc.).
import { createContext, useContext, useState } from 'react';
import { ScrollView } from 'react-native';
import { GestureDetector, useNativeGesture } from 'react-native-gesture-handler';
import Animated, { scrollTo, useAnimatedRef, useAnimatedScrollHandler } from 'react-native-reanimated';

/** Donné par la feuille : `geste`, son glissé ; `y`, sa descente ; `defile`, à tenir à jour ici. Nul quand seul l'en-tête se glisse. */
export const Glisse = createContext(null);

const Liste = Animated.createAnimatedComponent(ScrollView);

/** À la place de ScrollView dans une feuille. Un contenu qui tient dans la feuille ne défile pas. */
export default function Defilement(props) {
  const glisse = useContext(Glisse);
  return glisse ? <Lie glisse={glisse} {...props} /> : <ScrollView overScrollMode="never" {...props} />;
}

function Lie({ glisse, children, ...props }) {
  const { geste, y, defile } = glisse;
  const liste = useAnimatedRef();
  const [cadre, setCadre] = useState(0);
  const [contenu, setContenu] = useState(0);
  const depasse = !(cadre > 0 && contenu > 0) || contenu > cadre + 1;
  // Le défilement natif et le glissé de la feuille lisent le même doigt : l'un ne coupe pas l'autre
  const natif = useNativeGesture({ simultaneousWith: geste });
  const suivre = useAnimatedScrollHandler({
    onScroll: (e) => {
      // La feuille est descendue : le contenu attend, en haut, qu'elle soit revenue à sa place
      if (y.get() > 0) scrollTo(liste, 0, 0, false);
      else defile.set(e.contentOffset.y);
    },
  });
  return (
    <GestureDetector gesture={natif}>
      <Liste
        {...props}
        ref={liste}
        bounces={false}
        overScrollMode="never"
        scrollEnabled={depasse}
        scrollEventThrottle={16}
        onLayout={(e) => setCadre(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, hauteur) => setContenu(hauteur)}
        onScroll={suivre}
      >
        {children}
      </Liste>
    </GestureDetector>
  );
}
