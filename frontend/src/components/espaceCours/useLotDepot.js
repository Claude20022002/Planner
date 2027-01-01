import { useCallback, useEffect, useRef, useState } from 'react';
import { deposerFichier, deposerFichierClasse, espaceCoursAPI, titreDuFichier } from '../../services/espaceCours';
import { DELAI_ARRET_MS, abandonnerRestants, creerLot, executerLot, lotEnSuspens, preparerReprise } from './lotDepot';

/**
 * État du lot de dépôt d'une classe : envoi, pause, reprise, arrêt après 10 s.
 * Le bilan reste en mémoire pendant que la page recharge les sections.
 * Un changement de classe arrête le lot et le vide.
 */
export default function useLotDepot({ idCours, idGroupe, onRecharger }) {
  const [lot, setLot] = useState(null);
  const [peutArreter, setPeutArreter] = useState(false);
  const lotRef = useRef(null);
  const ctrl = useRef(null);
  const minuteur = useRef(null);
  const classeRef = useRef({ idCours, idGroupe });
  classeRef.current = { idCours, idGroupe };

  const poser = (suivant) => {
    lotRef.current = suivant;
    setLot(suivant);
  };

  const lancer = useCallback(async (courant) => {
    const classe = { idCours: courant.idCours, idGroupe: courant.idGroupe };
    ctrl.current = new AbortController();
    setPeutArreter(false);
    minuteur.current = setTimeout(() => {
      if (lotRef.current?.etat === 'envoi') setPeutArreter(true);
    }, DELAI_ARRET_MS);
    await executerLot(courant, {
      signal: ctrl.current.signal,
      enLigne: () => (typeof navigator === 'undefined' ? true : navigator.onLine),
      onMaj: (suivant) => {
        if (suivant.idCours !== classeRef.current.idCours || suivant.idGroupe !== classeRef.current.idGroupe) return;
        poser(suivant);
      },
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
    if (classe.idCours !== classeRef.current.idCours || classe.idGroupe !== classeRef.current.idGroupe) return;
    await onRecharger?.();
  }, [onRecharger]);

  const demarrer = useCallback(async ({ fichiers, brouillon, idSection, titreSection }) => {
    if (!fichiers?.length || lotEnSuspens(lotRef.current)) return;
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

  const abandonner = useCallback(() => {
    if (lotRef.current?.etat === 'pause') poser(abandonnerRestants(lotRef.current));
  }, []);

  const arreter = useCallback(() => {
    ctrl.current?.abort();
  }, []);

  useEffect(() => {
    ctrl.current?.abort();
    clearTimeout(minuteur.current);
    lotRef.current = null;
    setLot(null);
    setPeutArreter(false);
  }, [idCours, idGroupe]);

  useEffect(() => () => {
    clearTimeout(minuteur.current);
    ctrl.current?.abort();
  }, []);

  return { lot, peutArreter, occupe: lotEnSuspens(lot), demarrer, reprendre, abandonner, arreter };
}
