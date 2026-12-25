/**
 * Un seul envoi à la fois (EDT-09 E3b) : un double clic sur « Appliquer » n'envoie le lot qu'une fois.
 * `drapeau` est un objet { current } (un useRef dans useGlisser), qui garde l'envoi en cours d'un rendu à l'autre ;
 * `signaler` reçoit vrai au départ et faux à la fin, pour l'état du bouton. Rend faux si un envoi était déjà en cours.
 */
export const unSeulEnvoi = async (drapeau, envoyer, signaler = () => {}) => {
  if (drapeau.current) return false;
  drapeau.current = true;
  signaler(true);
  try {
    await envoyer();
    return true;
  } finally {
    drapeau.current = false;
    signaler(false);
  }
};
