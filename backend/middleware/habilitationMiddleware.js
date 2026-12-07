import { aDroit, droitSansPortee } from "../services/habilitations/matrice.js";
import { objetDansPortee } from "../services/habilitations/portee.js";

/**
 * Contrôle d'une requête par droit nommé et par portée (ADM-01, § 4.10 du plan). Les rôles et les
 * portées sont ceux que authenticateToken a lus en base : le jeton ne décide jamais.
 * 403 : aucun rôle du compte n'a le droit. 404 : l'objet n'existe pas, ou il est hors de la portée
 * du responsable pédagogique (la réponse ne distingue pas les deux).
 */

const nonConnecte = (res) => res.status(401).json({ message: "Authentification requise", error: "Vous devez être connecté pour accéder à cette ressource" });
const introuvable = (res) => res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });

/** Exige un droit nommé de services/habilitations/matrice.js : 403 sinon. */
export const exigerDroit = (droit) => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    if (!aDroit(req.user, droit)) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    return next();
};

/**
 * Le compte a le droit sur cet objet, ou la ressource est la sienne (annexe : « soi, DIR, SCO,
 * PED ») : le titulaire garde l'accès à sa fiche sans qu'aucun rôle du personnel ne soit requis.
 * L'identifiant vient du paramètre d'URL seul, jamais du corps. Pose req.estSoi, que exigerPortee
 * honore : la fiche de soi-même n'a pas de portée. À placer après authenticateToken.
 */
export const exigerDroitOuSoi = (droit, idParam = "id") => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    const id = Number.parseInt(req.params[idParam], 10);
    if (Number.isInteger(id) && id === req.user.id_user) {
        req.estSoi = true;
        return next();
    }
    if (!aDroit(req.user, droit)) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    return next();
};

/**
 * Exige que l'objet de la requête soit dans la portée du compte, pour ce droit (§ 4.3 : chaque
 * rôle a ses propres portées). resoudre(req) renvoie les couples (filière, niveau) de l'objet
 * (services/habilitations/portee.js), ou null s'il n'existe pas. Un compte qui a le droit sans
 * limite de portée (secrétariat, direction, responsable à portée école) passe sans lecture ; l'objet
 * introuvable reste au contrôleur. La fiche de soi-même (exigerDroitOuSoi) n'a pas de portée. À
 * placer après exigerDroit(droit).
 */
export const exigerPortee = (droit, resoudre) => async (req, res, next) => {
    try {
        if (!req.user) return nonConnecte(res);
        if (req.estSoi || droitSansPortee(req.user, droit)) return next();
        const couples = await resoudre(req);
        if (!couples || !objetDansPortee(req.user, couples, droit)) return introuvable(res);
        return next();
    } catch (erreur) {
        return next(erreur);
    }
};
