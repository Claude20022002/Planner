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
 * Exige que l'identifiant de la route soit celui du compte : son profil, ses notifications, ses
 * appareils (annexe, lignes R236 à R240, R386 et R388). Un droit de repli, facultatif, ouvre en
 * plus les identifiants des autres comptes (`comptes.lire` pour la fiche d'un compte, SYS). Le
 * refus est un 403 `DROIT_REQUIS`, comme un droit manquant : la réponse ne dit pas si l'objet
 * existe. À placer après exigerDroit("compte.soi") ou exigerDroit("notifications.soi").
 */
export const exigerSoi = (idParam = "id", droitDeRepli = null) => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    const id = Number.parseInt(req.params[idParam], 10);
    if (Number.isInteger(id) && id === req.user.id_user) return next();
    if (droitDeRepli && aDroit(req.user, droitDeRepli)) return next();
    return res.status(403).json({ message: "Accès refusé", error: "Vous ne pouvez accéder qu'à vos propres ressources", code: "DROIT_REQUIS" });
};

/**
 * Exige que l'objet de la requête soit dans la portée du compte, pour ce droit (§ 4.3 : chaque
 * rôle a ses propres portées). resoudre(req) renvoie les couples (filière, niveau) de l'objet
 * (services/habilitations/portee.js), ou null s'il n'existe pas. Un compte qui a le droit sans
 * limite de portée (secrétariat, direction, responsable à portée école) passe sans lecture ; l'objet
 * introuvable reste au contrôleur. À placer après exigerDroit(droit).
 */
export const exigerPortee = (droit, resoudre) => async (req, res, next) => {
    try {
        if (!req.user) return nonConnecte(res);
        if (droitSansPortee(req.user, droit)) return next();
        const couples = await resoudre(req);
        if (!couples || !objetDansPortee(req.user, couples, droit)) return introuvable(res);
        return next();
    } catch (erreur) {
        return next(erreur);
    }
};
