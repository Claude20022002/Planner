// Chargement annulable des listes et détails des questions.
import { useCallback, useEffect, useRef, useState } from 'react';

export const hauteurAction = { minBlockSize: 44, textTransform: 'none', letterSpacing: 'normal' };
export const texteSaisi = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxInlineSize: '72ch' };
export const statutAcces = (erreur) => [401, 403, 404].includes(erreur?.status);

export function useLecture(charger, fusionner) {
  const [etat, setEtat] = useState({ donnees: null, attente: true, erreur: null });
  const controle = useRef(null);

  const lire = useCallback(async (curseur) => {
    controle.current?.abort();
    const courant = new AbortController();
    controle.current = courant;
    setEtat((ancien) => ({ ...ancien, attente: true, erreur: null }));
    try {
      const donnees = await charger(courant.signal, curseur);
      if (!courant.signal.aborted) setEtat((ancien) => ({
        donnees: curseur ? fusionner(ancien.donnees, donnees) : donnees,
        attente: false, erreur: null,
      }));
    } catch (erreur) {
      if (!courant.signal.aborted) setEtat((ancien) => ({
        donnees: statutAcces(erreur) ? null : ancien.donnees, attente: false, erreur,
      }));
    }
  }, [charger, fusionner]);

  const arreter = useCallback(() => {
    controle.current?.abort();
    setEtat((ancien) => ({ ...ancien, attente: false, erreur: new Error() }));
  }, []);

  useEffect(() => {
    lire();
    return () => controle.current?.abort();
  }, [lire]);

  return { ...etat, lire, arreter };
}
