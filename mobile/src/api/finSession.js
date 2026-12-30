// Rôle : prévenir ce qui travaille encore quand la session se ferme (déconnexion ou session perdue) : un envoi que son écran ne suit plus s'arrête là.
const suiveurs = new Set();

/** `rappel` est appelé à la fin de la session. Rend de quoi ne plus l'être, à appeler quand le travail est fini. */
export const surFinDeSession = (rappel) => {
  suiveurs.add(rappel);
  return () => { suiveurs.delete(rappel); };
};

/** Appelé par api/client.js quand les jetons sont retirés. */
export const direFinDeSession = () => [...suiveurs].forEach((rappel) => rappel());
