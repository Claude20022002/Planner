// Rôle : phrases de l'enseignant (MOB-02) : l'appel d'une séance, ses états et ses refus. Français, puis anglais sur le même sens.
/** Choisit le paquet selon la langue de l'écran. */
export const textesEnseignant = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  appel: {
    titre: 'Appel',
    faire: 'Faire l’appel',
    ouvrir: 'Ouvrir l’appel',
    fermer: 'Fermer l’appel',
    continuer: 'Continuer',
    fermerTitre: 'Fermer l’appel ?',
    fermerTexte: 'Les marques restent modifiables, et l’appel peut se rouvrir, le jour de la séance.',
    compteur: (presents, attendus) => (presents === 1 ? `1 présent sur ${attendus}` : `${presents} présents sur ${attendus}`),
    retards: (n) => (n === 1 ? '1 retard' : `${n} retards`),
    ouvertA: (heure) => `Ouvert à ${heure}`,
    fermeA: (heure) => `Fermé à ${heure}`,
    pasOuvert: 'Pas encore ouvert',
    suiviCoupe: 'La liste n’est plus à jour : le réseau ne répond pas. Elle reprend seule.',
    chargement: 'Chargement de la liste d’appel',
    aucunEtudiant: 'Aucun étudiant inscrit à cette séance.',
    statuts: { present: 'Présent', retard: 'Retard', absent: 'Absent' },
    ligneAide: 'Toucher pour changer son état',
    marquer: (statut) => `Marquer ${statut}`,
    refus: {
      reseau: 'Le réseau ne répond pas. Réessayez quand la connexion revient.',
      droit: 'Cette séance ne vous revient pas. Son enseignant seul fait l’appel.',
      moment: 'L’appel se fait le jour de la séance.',
      introuvable: 'Cette séance n’existe plus.',
      echec: 'La demande n’a pas abouti. Réessayez.',
    },
  },
};

const en = {
  appel: {
    titre: 'Attendance',
    faire: 'Take attendance',
    ouvrir: 'Open attendance',
    fermer: 'Close attendance',
    continuer: 'Keep going',
    fermerTitre: 'Close attendance?',
    fermerTexte: 'Marks stay editable, and attendance can be reopened, on the day of the class.',
    compteur: (presents, attendus) => `${presents} present out of ${attendus}`,
    retards: (n) => (n === 1 ? '1 late' : `${n} late`),
    ouvertA: (heure) => `Opened at ${heure}`,
    fermeA: (heure) => `Closed at ${heure}`,
    pasOuvert: 'Not open yet',
    suiviCoupe: 'The list is out of date: the network isn’t answering. It will resume by itself.',
    chargement: 'Loading the attendance list',
    aucunEtudiant: 'No student is enrolled in this class.',
    statuts: { present: 'Present', retard: 'Late', absent: 'Absent' },
    ligneAide: 'Tap to change the status',
    marquer: (statut) => `Mark ${statut}`,
    refus: {
      reseau: 'The network isn’t answering. Try again when you’re back online.',
      droit: 'This class isn’t yours. Only its teacher takes attendance.',
      moment: 'Attendance is taken on the day of the class.',
      introuvable: 'This class no longer exists.',
      echec: 'The request didn’t go through. Try again.',
    },
  },
};