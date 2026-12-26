// Rôle : donner un quiz à une ou plusieurs classes (MOB-25, lot A) : une passation par classe, et un nouvel essai qui ne la donne pas deux fois.
import { instantEcole } from '../../../../shared/dates.js';
import { lancerQuiz } from '../../direct/lancer';
import { listerPassations, ouvrirPassation } from './api';
import { cheminPassation, estDirect } from './historique';
import { estOuverte } from './passation';

/** Le serveur ne connaît que le groupe : deux cours du même groupe font une seule ligne. */
export const groupesDe = (classes) => {
  const groupes = new Map();
  for (const c of classes ?? []) {
    const groupe = groupes.get(c.id_groupe) ?? { id: c.id_groupe, nom: c.nom_groupe, cours: [] };
    if (!groupe.cours.includes(c.nom_cours)) groupe.cours.push(c.nom_cours);
    groupes.set(c.id_groupe, groupe);
  }
  return [...groupes.values()];
};

/** Paramètre d'adresse qui garde la classe d'où l'on vient, d'un écran de quiz au suivant ; rien sans classe. */
export const classeSuivie = (groupe) => (groupe ? { groupe: String(groupe) } : {});

/** Fin du jour choisi, à l'heure de l'école ; sans jour, le quiz reste ouvert. */
export const finDuJour = (jour) => (jour ? instantEcole(jour, '23:59').toISOString() : null);

const envoyer = async (idQuiz, mode, groupe, fermeture) => {
  if (mode === 'direct') return lancerQuiz({ idQuestionnaire: idQuiz, idGroupe: groupe.id });
  const passation = await ouvrirPassation(idQuiz, { idGroupe: groupe.id, fermeture });
  return { chemin: cheminPassation(passation), code: passation.code };
};

/**
 * Rend `{ recus: [{ groupe, chemin, code }], echecs: [{ groupe, erreur }] }`. `connues` : les passations lues à
 * l'ouverture de l'écran. `reprise` : un essai a échoué, peut-être après son arrivée au serveur. La liste relue
 * dit alors ce qui est déjà donné ; illisible, rien ne part.
 */
export const donnerQuiz = async ({ idQuiz, mode, groupes, jour, connues, reprise = false }) => {
  const recus = [];
  const echecs = [];
  let arrivees = [];
  if (reprise) {
    try {
      arrivees = (await listerPassations(idQuiz)).filter((p) => !connues.has(p.id_session) && estOuverte(p) && estDirect(p) === (mode === 'direct'));
    } catch (erreur) {
      return { recus, echecs: groupes.map((groupe) => ({ groupe, erreur })) };
    }
  }
  for (const groupe of groupes) {
    const arrivee = arrivees.find((p) => p.id_groupe === groupe.id);
    try {
      const passation = arrivee ? { chemin: cheminPassation(arrivee), code: arrivee.code } : await envoyer(idQuiz, mode, groupe, finDuJour(jour));
      recus.push({ groupe, ...passation });
    } catch (erreur) {
      echecs.push({ groupe, erreur });
    }
  }
  return { recus, echecs };
};
