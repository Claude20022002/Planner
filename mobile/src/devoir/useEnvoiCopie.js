// Rôle : état de l'envoi d'une copie (G5-11) : occupé tout de suite, pourcentage après une seconde, « Arrêter » après dix (RI-35).
import { useEffect, useRef, useState } from 'react';
import { envoyerCopie } from './copie';

export const DELAI_PROGRESSION_MS = 1_000;
export const DELAI_ARRET_MS = 10_000;
const REPOS = { envoi: false, pourcent: null, arretable: false };

/** Rend { envoi, pourcent, arretable, envoyer(id, fichier) → { ok, raison }, arreter }. Quitter l'écran laisse partir la copie. */
export default function useEnvoiCopie() {
  const [etat, setEtat] = useState(REPOS);
  const controleur = useRef(null);
  const monte = useRef(true);
  useEffect(() => {
    monte.current = true;
    return () => { monte.current = false; };
  }, []);

  const envoyer = async (id, fichier) => {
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
      return await envoyerCopie(id, fichier, {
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
