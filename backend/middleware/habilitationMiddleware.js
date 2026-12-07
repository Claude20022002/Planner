import { aDroit, droitSansPortee } from "../services/habilitations/matrice.js";
import { objetDansPortee } from "../services/habilitations/portee.js";
import { aUnRoleDuPersonnel } from "../services/habilitations/roles.js";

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
 * Exige qu'au moins un des droits nommés soit porté par le compte : 403 sinon. Sert aux routes
 * dont l'annexe admet deux populations distinctes qui n'ont pas le même droit (par exemple
 * `changements.demander` pour l'enseignant et `changements.traiter` pour le secrétariat). Le
 * contrôle « ses séances, soi » reste dans le contrôleur : un droit n'y dit jamais quel objet.
 */
export const exigerDroitParmi = (...droits) => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    if (!droits.some((droit) => aDroit(req.user, droit))) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    return next();
};

/**
 * Le compte agit sur lui-même (identifiant d'URL égal au sien), ou bien il porte le droit donné :
 * 403 sinon. Aucun droit de la matrice ne dit « soi-même » ; `compte.soi` et `notifications.soi`
 * l'expriment par la portée de la route, pas par un rôle. L'identifiant est lu UNIQUEMENT dans
 * l'URL : le corps est contrôlé par le client. Pose `req.estSoi`, que exigerPortee honore : la
 * ressource de soi-même n'a pas de portée.
 */
export const exigerDroitOuSoi = (droit, idParam = "id") => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    const idDemande = Number.parseInt(req.params[idParam], 10);
    if (Number.isInteger(idDemande) && idDemande === req.user.id_user) {
        req.estSoi = true;
        return next();
    }
    if (!aDroit(req.user, droit)) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    return next();
};

/**
 * Exige un compte du personnel (les huit rôles du personnel, A15) : 403 sinon. Pour les routes
 * qu'aucun droit de la matrice ne nomme mais que l'annexe réserve au personnel — « mes
 * surveillances » (R167) : ce n'est pas un droit qu'on a, c'est une désignation qu'on reçoit.
 * Le service ne rend que les surveillances du compte, jamais celles des autres.
 */
export const exigerPersonnel = () => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    if (!aUnRoleDuPersonnel(req.user)) {
        return res.status(403).json({ message: "Accès refusé", error: "Réservé au personnel de l'administration", code: "DROIT_REQUIS" });
    }
    return next();
};

/**
 * Exige que l'objet de la requête soit dans la portée du compte, pour ce droit (§ 4.3 : chaque
 * rôle a ses propres portées). resoudre(req) renvoie les couples (filière, niveau) de l'objet
 * (services/habilitations/portee.js), ou null s'il n'existe pas. Un compte qui a le droit sans
 * limite de portée (secrétariat, direction, responsable à portée école) passe sans lecture ; l'objet
 * introuvable reste au contrôleur. Une ressource obtenue par « soi » (exigerDroitOuSoi) n'a pas
 * de portée à résoudre. À placer après exigerDroit(droit).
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
