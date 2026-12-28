// Rôle : suivre l'envoi d'un fichier (G5-11) : occupé tout de suite, pourcentage après une seconde, « Arrêter » après dix (RI-35). Commun à la copie d'un devoir et aux remises d'un stage.
import { useEffect, useRef, useState } from 'react';

export const DELAI_PROGRESSION_MS = 1_000;
export const DELAI_ARRET_MS = 10_000;
const REPOS = { envoi: false, pourcent: null, arretable: false };

/**
 * `partir(...arguments, { signal, surProgression })` fait l'envoi et rend son résultat.
 * Rend { envoi, pourcent, arretable, envoyer(...arguments), arreter }. Quitter l'écran laisse partir le fichier.
 */
export default function useEnvoiSuivi(partir) {
  const [etat, setEtat] = useState(REPOS);
  const controleur = useRef(null);
  const monte = useRef(true);
  useEffect(() => {
    monte.current = true;
    return () => { monte.current = false; };
  }, []);

  const envoyer = async (...recus) => {
    const celui = new AbortController();
    controleur.current = celui;
    const dire = (suite) => { if (monte.current && controleur.current === celui) setEtat((e) => ({ ...e, ...suite })); };
    let parti = 0;
    let visible = false;
    dire({ ...REPOS, envoi: true });
    const minuteries = [
      setTimeout(() => { visible = true; dire({ pourcent: parti }); }, DELAI_PROGRESSION_MS),
      setTimeout(() => dire({ arretable: true }), DELAI_ARRET_MS),
    ];
    try {
      return await partir(...recus, {
        signal: celui.signal,
        surProgression: (valeur) => {
          parti = valeur;
          if (visible) dire({ pourcent: valeur });
        },
      });
    } finally {
      minuteries.forEach(clearTimeout);
      dire(REPOS);
    }
  };

  return { ...etat, envoyer, arreter: () => controleur.current?.abort() };
}
