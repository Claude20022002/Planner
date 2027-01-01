import { useCallback, useEffect, useRef, useState } from 'react';
import { deposerFichier, deposerFichierClasse, espaceCoursAPI, titreDuFichier } from '../../services/espaceCours';
import { DELAI_ARRET_MS, creerLot, executerLot, montrerArreter, preparerReprise } from './lotDepot';

/**
 * État du lot de dépôt d'une classe : envoi, pause, reprise, arrêt après 10 s.
 * Le bilan reste en mémoire pendant que la page recharge les sections.
 */
export default function useLotDepot({ idCours, idGroupe, onRecharger }) {
  const [lot, setLot] = useState(null);
  const [peutArreter, setPeutArreter] = useState(false);
  const lotRef = useRef(null);
  const ctrl = useRef(null);
  const minuteur = useRef(null);

  const poser = (suivant) => {
    lotRef.current = suivant;
    setLot(suivant);
  };

  const lancer = useCallback(async (courant) => {
    ctrl.current = new AbortController();
    setPeutArreter(false);
    minuteur.current = setTimeout(() => setPeutArreter(montrerArreter(lotRef.current)), DELAI_ARRET_MS);
    await executerLot(courant, {
      signal: ctrl.current.signal,
      enLigne: () => (typeof navigator === 'undefined' ? true : navigator.onLine),
      onMaj: poser,
      deposer: (ligne, { cible, brouillon, signal, onProgression }) => {
        const titre = titreDuFichier(ligne.fichier);
        const options = { brouillon, signal };
        return cible.idSection
          ? deposerFichier(cible.idSection, ligne.fichier, titre, onProgression, options)
          : deposerFichierClasse(cible.idCours, cible.idGroupe, ligne.fichier, titre, onProgression, options);
      },
      masquer: (id) => espaceCoursAPI.modifierSupport(id, { visible: false }),
    });
    clearTimeout(minuteur.current);
    setPeutArreter(false);
    await onRecharger?.();
  }, [onRecharger]);

  const demarrer = useCallback(async ({ fichiers, brouillon, idSection, titreSection }) => {
    if (!fichiers?.length) return;
    const courant = creerLot({ fichiers, brouillon, idSection, idCours, idGroupe, titreSection });
    poser(courant);
    await lancer(courant);
  }, [idCours, idGroupe, lancer]);

  const reprendre = useCallback(async () => {
    if (!lotRef.current) return;
    preparerReprise(lotRef.current);
    poser({ ...lotRef.current, lignes: lotRef.current.lignes.map((l) => ({ ...l })) });
    await lancer(lotRef.current);
  }, [lancer]);

  const arreter = useCallback(() => {
    ctrl.current?.abort();
  }, []);

  useEffect(() => () => {
    clearTimeout(minuteur.current);
    ctrl.current?.abort();
  }, []);

  return { lot, peutArreter, occupe: lot?.etat === 'envoi', demarrer, reprendre, arreter };
}
