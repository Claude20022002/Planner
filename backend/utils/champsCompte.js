// Rôle : la liste des champs affichés d'un compte, quand une réponse joint un compte (Users) à autre chose.
//
// Une réponse nomme ce qu'elle montre, jamais ce qu'elle cache : un champ ajouté demain au modèle Users
// ne part ainsi vers aucun écran sans avoir été écrit ici. Prendre la liste la plus courte qui suffit à
// l'écran. tests/architecture/champsCompte.test.js refuse l'écriture inverse (« tout sauf … »).

/** Le nom d'une personne : séances, emplois du temps, versions d'un planning. */
export const COMPTE_AFFICHE = Object.freeze(["id_user", "nom", "prenom"]);

/** L'enseignant qui demande un report : l'administration le joint par courriel (écran et export). */
export const COMPTE_DEMANDEUR = Object.freeze([...COMPTE_AFFICHE, "email"]);

/** La fiche d'un étudiant, pour le personnel qui la tient et pour lui-même (écran et export). */
export const COMPTE_FICHE = Object.freeze([...COMPTE_AFFICHE, "identifiant", "email", "telephone"]);

/** Un enseignant dans une liste de choix : `actif` écarte les comptes désactivés des choix proposés. */
export const COMPTE_ENSEIGNANT = Object.freeze([...COMPTE_AFFICHE, "actif"]);

/** La fiche d'un enseignant, pour qui a le droit `enseignants.fiche` et pour lui-même (écran et export). */
export const COMPTE_ENSEIGNANT_FICHE = Object.freeze([...COMPTE_FICHE, "actif"]);
