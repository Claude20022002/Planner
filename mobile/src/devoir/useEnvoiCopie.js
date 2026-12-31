// Rôle : état de l'envoi d'une copie (G5-11) ; le suivi est commun à tous les envois (api/useEnvoiSuivi.js), et la copie locale part dès qu'elle ne sert plus.
import { useEffect, useRef } from 'react';
import useEnvoiSuivi from '../api/useEnvoiSuivi';
import { effacerCopie } from '../fichiers/copies';
import { envoyerCopie } from './copie';

export { DELAI_ARRET_MS, DELAI_PROGRESSION_MS } from '../api/useEnvoiSuivi';

/** Après ces réponses, l'écran ne propose plus de renvoyer le même fichier : sa copie locale ne sert plus. */
const SANS_SUITE = ['signature', 'ferme'];

const partir = (id, fichier, options) => envoyerCopie(id, fichier, options);

/** Rend { envoi, pourcent, arretable, envoyer(id, fichier) → { ok, raison }, arreter, garder(uri) : la photo que l'étudiant relit, null quand il renonce }. */
export default function useEnvoiCopie() {
  const suivi = useEnvoiSuivi(partir);
  const monte = useRef(true);
  const gardee = useRef(null); // copie locale d'un envoi à refaire ; pendant l'envoi, elle est lue : rien ne l'efface
  const garder = (uri) => {
    if (gardee.current && gardee.current !== uri) effacerCopie(gardee.current);
    gardee.current = uri;
    if (!monte.current) effacerCopie(uri); // l'écran s'est fermé pendant le choix
  };
  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
      garder(null);
    };
  }, []);

  const envoyer = async (id, fichier) => {
    if (gardee.current !== fichier.uri) garder(null);
    gardee.current = null;
    const fait = await suivi.envoyer(id, fichier);
    if (fait.ok || SANS_SUITE.includes(fait.raison) || !monte.current) effacerCopie(fichier.uri);
    else garder(fichier.uri);
    return fait;
  };

  return { ...suivi, envoyer, garder };
}
