// Rôle : garder l'écran allumé pendant un direct (MOB-23, lot 1). expo-keep-awake est déjà fourni par Expo.
import { useEffect } from 'react';

export default function useEcranAllume(actif) {
  useEffect(() => {
    if (!actif) return undefined;
    let vivant = true;
    let relacher = () => {};
    import('expo-keep-awake')
      .then((mod) => {
        if (!vivant) return;
        mod.activateKeepAwakeAsync?.('mob-23-direct');
        relacher = () => mod.deactivateKeepAwake?.('mob-23-direct');
      })
      .catch(() => {});
    return () => {
      vivant = false;
      relacher();
    };
  }, [actif]);
}
