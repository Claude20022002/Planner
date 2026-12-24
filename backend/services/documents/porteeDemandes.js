// Contrôle la file et la propriété d'une demande avant de lire son contenu.
import { Op } from "sequelize";
import { aDroit } from "../habilitations/matrice.js";
import { aRole } from "../habilitations/roles.js";
import {
    DROIT_LIRE_DEMANDES_ENSEIGNANTS, DROIT_TRAITER_DEMANDES, DROIT_TRAITER_DEMANDES_ENSEIGNANTS,
} from "../habilitations/droitsDocuments.js";
import { documentIntrouvable } from "./commun.js";

export const introuvable = () => documentIntrouvable("Demande");
export const estEnseignant = (user) => aRole(user, "enseignant");
export const litFileEnseignants = (user) => aDroit(user, DROIT_LIRE_DEMANDES_ENSEIGNANTS);
export const traiteFileEnseignants = (user) => aDroit(user, DROIT_TRAITER_DEMANDES_ENSEIGNANTS);
export const gereFileEtudiants = (user) => aDroit(user, DROIT_TRAITER_DEMANDES);

/** Le titulaire doit encore porter le rôle correspondant au profil enregistré. */
export const estTitulaire = (user, demande) => demande.id_user === user.id_user
    && (demande.profil_demandeur === "enseignant" ? estEnseignant(user) : user.role === "etudiant");

/** Accès obtenu par la file du profil, sans effet sur l'autre file. */
export const litParLaFile = (user, profil) => profil === "enseignant" ? litFileEnseignants(user) : gereFileEtudiants(user);

/** Les conditions SQL évitent de charger un dossier ou son PDF en dehors de la portée. */
export function porteeLectureDemandes(user) {
    const profils = [];
    for (const [profil, titulaire] of [["etudiant", user.role === "etudiant"], ["enseignant", estEnseignant(user)]]) {
        if (litParLaFile(user, profil)) profils.push({ profil_demandeur: profil });
        else if (titulaire) profils.push({ profil_demandeur: profil, id_user: user.id_user });
    }
    return profils.length ? { [Op.or]: profils } : { id_demande: -1 };
}

/** Masque les demandes d'une autre file lors d'un traitement. */
export function exigerGestionDemande(user, demande) {
    if (!demande) throw introuvable();
    const droit = demande.profil_demandeur === "enseignant" ? traiteFileEnseignants(user) : gereFileEtudiants(user);
    if (!droit) throw introuvable();
}
