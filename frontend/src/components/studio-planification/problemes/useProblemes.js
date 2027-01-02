/**
 * Lecture des problèmes du studio (EDT-09 P2, question 11) : à l'ouverture de l'onglet, quand la semaine change,
 * quand S2 signale « Appliquer » (`actualiser` change) et par « Actualiser ». L'appel en cours est annulé par le
 * suivant ; une réponse périmée est ignorée. Pendant un recalcul, le résultat précédent reste affiché.
 * États : `chargement` (premier calcul), `pret`, `erreur` ; `enCours` dit qu'un recalcul tourne.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { lireProblemes } from './apiProblemes.js';

export default function useProblemes({ semaine, actualiser = 0 }) {
  const [lecture, setLecture] = useState({ etat: 'chargement', donnees: null, enCours: true });
  const appel = useRef(null);

  const lire = useCallback(async () => {
    appel.current?.abort();
    const controleur = new AbortController();
    appel.current = controleur;
    if (!semaine) {
      setLecture({ etat: 'chargement', donnees: null, enCours: false });
      return;
    }
    setLecture((l) => ({ ...l, etat: l.donnees ? 'pret' : 'chargement', enCours: true }));
    try {
      const donnees = await lireProblemes(semaine, { signal: controleur.signal });
      if (appel.current !== controleur) return;
      setLecture({ etat: 'pret', donnees, enCours: false });
    } catch (erreur) {
      if (appel.current !== controleur || erreur?.name === 'AbortError') return;
      setLecture({ etat: 'erreur', donnees: null, enCours: false });
    }
  }, [semaine]);

  useEffect(() => {
    lire();
  }, [lire, actualiser]);

  // L'appel en cours s'annule quand l'onglet se ferme
  useEffect(() => () => appel.current?.abort(), []);

  return { ...lecture, recharger: lire };
}
