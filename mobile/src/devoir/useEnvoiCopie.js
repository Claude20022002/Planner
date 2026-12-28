// Rôle : état de l'envoi d'une copie (G5-11) ; le suivi est commun à tous les envois (api/useEnvoiSuivi.js).
import useEnvoiSuivi from '../api/useEnvoiSuivi';
import { envoyerCopie } from './copie';

export { DELAI_ARRET_MS, DELAI_PROGRESSION_MS } from '../api/useEnvoiSuivi';

const partir = (id, fichier, options) => envoyerCopie(id, fichier, options);

/** Rend { envoi, pourcent, arretable, envoyer(id, fichier) → { ok, raison }, arreter }. */
export default function useEnvoiCopie() {
  return useEnvoiSuivi(partir);
}
