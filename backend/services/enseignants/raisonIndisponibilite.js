// Rôle : dire qui lit la raison d'une indisponibilité, et ce que lisent les autres.
import { aDroit } from "../habilitations/matrice.js";

/** Début de la raison écrite par une absence ; une déclaration de disponibilité n'en a pas. */
export const PREFIXE_ABSENCE = "Absence : ";

/** Ce que lisent la planification, les réservations et les examens : jamais le texte écrit par la personne. */
export const libelleIndisponibilite = ({ raison_indisponibilite: raison }) =>
    raison?.startsWith(PREFIXE_ABSENCE) ? "absence déclarée" : "indisponibilité déclarée";

/** La déclaration telle que ce compte la lit : la raison va à son auteur et à qui traite les changements. */
export const declarationLisible = (user, disponibilite) => {
    const ligne = disponibilite.get({ plain: true });
    const lit = ligne.id_user_enseignant === user.id_user || aDroit(user, "changements.traiter");
    return lit ? ligne : { ...ligne, raison_indisponibilite: null };
};
