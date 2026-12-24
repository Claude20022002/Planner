/**
 * Lecture de la semaine du studio (EDT-09 E2) : un seul appel, `GET /api/studio-planification/semaine`.
 * États : `premiere` (rien de choisi), `chargement`, `pret`, `vide`, `introuvable` (404 : absent ou hors portée),
 * `interdit` (403), `erreur`. Pendant une nouvelle lecture, la semaine précédente reste affichée (`aria-busy`).
 * Une réponse périmée (vue ou semaine changée pendant la lecture) est ignorée.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { studioPlanificationAPI } from '../../services/api';
import { seancesDeLaVue } from './modeleGrille.js';

export const etatDErreur = (erreur) => {
  if (erreur?.status === 404) return 'introuvable';
  if (erreur?.status === 403) return 'interdit';
  return 'erreur';
};

export default function useSemaineStudio({ type, id, semaine }) {
  const [lecture, setLecture] = useState({ etat: 'premiere', donnees: null, nombre: 0 });
  const numero = useRef(0);

  const lire = useCallback(async () => {
    const ici = ++numero.current;
    if (!type || !id) {
      setLecture({ etat: 'premiere', donnees: null, nombre: 0 });
      return;
    }
    setLecture((l) => ({ ...l, etat: 'chargement' }));
    try {
      const donnees = await studioPlanificationAPI.semaine({ vue: type, id, semaine });
      if (ici !== numero.current) return;
      const nombre = seancesDeLaVue(donnees.jeu, donnees.vue).length;
      setLecture({ etat: nombre ? 'pret' : 'vide', donnees, nombre });
    } catch (erreur) {
      if (ici === numero.current) setLecture({ etat: etatDErreur(erreur), donnees: null, nombre: 0 });
    }
  }, [type, id, semaine]);

  useEffect(() => {
    lire();
  }, [lire]);

  return { ...lecture, recharger: lire };
}
