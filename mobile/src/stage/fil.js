// Rôle : ranger le fil d'un stage comme une conversation (MOB-23, lot 3, avenant du 28 déc.) : un séparateur par jour, et les messages qui se suivent regroupés. Sans affichage.
import { jour } from '../quand';

/** Les textes de la conversation, selon qui lit : `referent` ou `etudiant`. */
export const espaceDuFil = (lecteur) => (lecteur === 'etudiant' ? 'app.monStage' : 'app.stagesEncadres');

const JOUR = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
/** Au-delà, le même auteur commence un nouveau groupe, avec sa propre heure. */
export const ECART_GROUPE_MS = 5 * 60 * 1000;

const seSuivent = (a, b) => Boolean(a && b) && a.role === b.role && new Date(b.date) - new Date(a.date) <= ECART_GROUPE_MS;

/**
 * `messages` dans l'ordre d'envoi. Rend des lignes `{ cle, jour }` ou `{ cle, message, debut, fin }` :
 * `debut` et `fin` disent la place du message dans son groupe. Le jour est celui du téléphone, comme l'heure écrite à côté.
 */
export const rangerFil = (messages, langue) => {
  const jours = messages.map((m) => jour(m.date, langue, JOUR));
  return messages.flatMap((message, i) => {
    const nouveauJour = jours[i] !== jours[i - 1];
    const ligne = {
      cle: `message-${message.id}`,
      message,
      debut: nouveauJour || !seSuivent(messages[i - 1], message),
      fin: jours[i + 1] !== jours[i] || !seSuivent(message, messages[i + 1]),
    };
    return nouveauJour && jours[i] ? [{ cle: `jour-${message.id}`, jour: jours[i] }, ligne] : [ligne];
  });
};
