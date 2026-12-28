// Rôle : un formulaire envoyé se referme aussitôt ; l'écran où l'on revient dit ce qui a été fait (audit MOB-15, G8-11 et G9-16).
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

let laisse = null;

/** Avant `router.back()` : la phrase à dire, et l'écran qui la dira */
export const laisserMessage = (ecran, texte) => {
  laisse = { ecran, texte };
};

/** La phrase laissée pour cet écran, à montrer dans `EnvoiReussi`, qui l'annonce ; elle s'efface quand on le quitte */
export function useMessageLaisse(ecran) {
  const [texte, setTexte] = useState('');
  useFocusEffect(useCallback(() => {
    if (laisse?.ecran === ecran) {
      setTexte(laisse.texte);
      laisse = null;
    }
    return () => setTexte('');
  }, [ecran]));
  return texte;
}
