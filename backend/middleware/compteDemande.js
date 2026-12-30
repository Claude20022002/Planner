// Rôle : cherche une seule fois, avant la limite par compte et la connexion, le compte que désigne la saisie (identifiant ou adresse).
import { compteParCle } from "../services/comptes.js";
import { saisieDe } from "../utils/cleConnexion.js";
import { asyncHandler } from "./asyncHandler.js";

/** Pose `req.compteDemande` : le compte (avec son empreinte de mot de passe), ou null. */
export const chercherCompteDemande = asyncHandler(async (req, res, next) => {
    req.compteDemande = await compteParCle(saisieDe(req), { avecMotDePasse: true });
    next();
});
