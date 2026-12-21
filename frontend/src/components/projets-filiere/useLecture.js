// Lecture annulable avec nouvelle tentative, et indication différée pour une réponse lente.
import { useEffect, useRef, useState } from 'react';

export default function useLecture(charger) {
  const [essai, setEssai] = useState(0);
  const [etat, setEtat] = useState({});
  const controleActif = useRef(null);
  useEffect(() => {
    if (!charger) return;
    const controle = new AbortController();
    controleActif.current = controle;
    const publier = (resultat) => {
      if (!controle.signal.aborted) setEtat({ charger, essai, ...resultat });
    };
    const attente = setTimeout(() => publier({ attente: true }), 1000);
    const longue = setTimeout(() => publier({ attente: true, longue: true }), 10000);
    const terminer = () => {
      clearTimeout(attente);
      clearTimeout(longue);
      if (controleActif.current === controle) controleActif.current = null;
    };
    charger(controle.signal).then(
      (donnees) => publier({ donnees }), (erreur) => publier({ erreur }),
    ).finally(terminer);
    return () => { controle.abort(); terminer(); };
  }, [charger, essai]);
  const relire = () => setEssai((valeur) => valeur + 1);
  const arreter = () => {
    controleActif.current?.abort();
    setEtat({ charger, essai, interrompu: true });
  };
  const resultat = etat.charger === charger && etat.essai === essai ? etat : {};
  return { ...resultat, relire, arreter };
}
