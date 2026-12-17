// Rôle : repli d'accessibilité de la vue Semaine (lot 13n) : la liste par jour au lieu de la grille quand le texte est agrandi au-delà du plafond de la grille, ou quand TalkBack est actif ; suit les deux réglages écran ouvert.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, useWindowDimensions } from 'react-native';

/**
 * 1,3 : le premier cran d'Android au-dessus du plafond de la grille (1,2, `maxFontSizeMultiplier`) ; au-delà, la
 * grille ne rend plus la taille choisie, la liste si (coordinateur, 14 déc., question 1).
 */
export const SEUIL_LISTE = 1.3;

/** Vrai quand la Semaine doit s'afficher en liste par jour. */
export const semaineEnListe = (fontScale, lecteurActif) => Boolean(lecteurActif) || (Number(fontScale) || 1) >= SEUIL_LISTE;

/** TalkBack, lu à l'ouverture puis suivi ; une lecture en échec compte comme éteint. */
const useLecteurEcran = () => {
  const [actif, setActif] = useState(false);
  useEffect(() => {
    let vivant = true;
    AccessibilityInfo.isScreenReaderEnabled()
      .then((oui) => vivant && setActif(Boolean(oui)))
      .catch(() => {});
    const abonnement = AccessibilityInfo.addEventListener('screenReaderChanged', (oui) => setActif(Boolean(oui)));
    return () => {
      vivant = false;
      abonnement?.remove?.();
    };
  }, []);
  return actif;
};

/** La Semaine en liste ? L'échelle du texte suit le réglage du téléphone par `useWindowDimensions`. */
export function useSemaineEnListe() {
  const { fontScale } = useWindowDimensions();
  const lecteur = useLecteurEcran();
  return semaineEnListe(fontScale, lecteur);
}
