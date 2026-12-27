// Rôle : contenu défilant d'une feuille : tiré vers le bas quand il est tout en haut, il la ferme (essai iPhone du 27 déc.).
import { createContext, useContext, useEffect, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { tireAssez } from './glisser';

/** Donné par la feuille : `enHaut`, référence vraie quand ses propres gestes peuvent prendre le contenu ; `partir`, sa descente */
export const EnHaut = createContext(null);

/**
 * À la place de ScrollView dans une feuille.
 *  - Le contenu tient dans la feuille : il ne défile pas, et la feuille suit le doigt.
 *  - Il dépasse, sur iPhone : le défilement natif prend toujours le geste avant la feuille. On lit donc son
 *    étirement au lâcher : tiré au-delà du haut, la feuille se ferme.
 *  - Il dépasse, sur Android, où rien ne s'étire : la feuille prend le geste quand le contenu est en haut.
 */
export default function Defilement({ children, ...props }) {
  const feuille = useContext(EnHaut);
  const [cadre, setCadre] = useState(0);
  const [contenu, setContenu] = useState(0);
  const depasse = !(cadre > 0 && contenu > 0) || contenu > cadre + 1;
  const etirable = depasse && Platform.OS === 'ios';
  const enHaut = feuille?.enHaut;
  useEffect(() => {
    if (!enHaut) return undefined;
    enHaut.current = !etirable;
    return () => { enHaut.current = true; };
  }, [enHaut, etirable]);
  return (
    <ScrollView
      {...props}
      bounces={etirable}
      overScrollMode="never"
      scrollEnabled={depasse}
      scrollEventThrottle={16}
      onLayout={(e) => setCadre(e.nativeEvent.layout.height)}
      onContentSizeChange={(_, hauteur) => setContenu(hauteur)}
      onScroll={(e) => { if (enHaut && !etirable) enHaut.current = e.nativeEvent.contentOffset.y <= 1; }}
      onScrollEndDrag={(e) => { if (etirable && tireAssez(e.nativeEvent)) feuille?.partir(); }}
    >
      {children}
    </ScrollView>
  );
}
