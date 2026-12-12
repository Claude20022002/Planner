// Rôle : faire lire une phrase par le lecteur d'écran. `accessibilityLiveRegion` n'existe que sur Android ; sur iPhone, il faut l'annoncer (audit MOB-15, G2-5).
import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export const annoncer = (texte) => {
  if (texte) AccessibilityInfo.announceForAccessibility(String(texte));
};

/** Pour un texte déjà posé dans une zone « live » : Android le lit seul, l'iPhone a besoin de l'annonce */
export function useAnnonceIphone(texte) {
  useEffect(() => {
    if (Platform.OS === 'ios') annoncer(texte);
  }, [texte]);
}
