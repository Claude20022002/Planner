// Rôle : contenu défilant d'une feuille : il dit à la feuille s'il est tout en haut, pour qu'un glissé vers le bas la ferme au lieu de ne rien faire (essai iPhone du 27 déc.).
import { createContext, useContext, useEffect, useState } from 'react';
import { ScrollView } from 'react-native';

/** Référence tenue par la feuille : vrai quand son contenu est en haut, ou ne défile pas */
export const EnHaut = createContext(null);

/**
 * À la place de ScrollView dans une feuille. Un contenu qui tient dans la feuille ne défile pas : sur
 * iPhone, le défilement prenait le geste et le contenu rebondissait sur place. Le rebond est coupé pour la même raison.
 */
export default function Defilement({ children, ...props }) {
  const enHaut = useContext(EnHaut);
  const [cadre, setCadre] = useState(0);
  const [contenu, setContenu] = useState(0);
  const mesure = cadre > 0 && contenu > 0;
  const depasse = !mesure || contenu > cadre + 1;
  useEffect(() => {
    if (!enHaut) return undefined;
    if (!depasse) enHaut.current = true;
    return () => { enHaut.current = true; };
  }, [enHaut, depasse]);
  return (
    <ScrollView
      {...props}
      bounces={false}
      overScrollMode="never"
      scrollEnabled={depasse}
      scrollEventThrottle={16}
      onLayout={(e) => setCadre(e.nativeEvent.layout.height)}
      onContentSizeChange={(_, hauteur) => setContenu(hauteur)}
      onScroll={(e) => { if (enHaut) enHaut.current = e.nativeEvent.contentOffset.y <= 1; }}
    >
      {children}
    </ScrollView>
  );
}
