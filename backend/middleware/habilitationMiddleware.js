import { aDroit, droitSansPortee } from "../services/habilitations/matrice.js";
import { objetDansPortee } from "../services/habilitations/portee.js";
import { aUnRoleDuPersonnel } from "../services/habilitations/roles.js";
import { identifiantInvalide, lireIdentifiant } from "../utils/identifiantAdresse.js";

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
 * (repris de c3a, Destroya2)
 */
export const exigerDroitParmi = (...droits) => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    if (!droits.some((droit) => aDroit(req.user, droit))) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    return next();
};

/**
 * Exige que l'identifiant de la route soit celui du compte : son profil, ses notifications, ses
 * appareils (annexe, lignes R236 à R240, R386 et R388). Le refus est un 403 `DROIT_REQUIS`, comme
 * un droit manquant : la réponse ne dit pas si l'objet existe. Aucun droit ne l'exprime —
 * `compte.soi` vaut pour tout le monde et ouvrirait la route à tous les comptes. À placer après
 * exigerDroit("compte.soi") ou exigerDroit("notifications.soi"). (repris de c1a, Destroya2)
 * L'identifiant est lu strictement (utils/identifiantAdresse.js) : illisible, il n'est jamais « soi ».
 */
export const exigerSoi = (idParam = "id") => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    if (lireIdentifiant(req.params[idParam]) === req.user.id_user) return next();
    return res.status(403).json({ message: "Accès refusé", error: "Vous ne pouvez accéder qu'à vos propres ressources", code: "DROIT_REQUIS" });
};

/**
 * Le compte agit sur lui-même (identifiant d'URL égal au sien), ou bien il porte le droit donné :
 * 403 sinon. Pour les routes dont l'annexe dit « soi, ou <droit> » (fiche d'un compte, d'un
 * enseignant ou d'un étudiant ; demandes d'un enseignant). L'identifiant est lu UNIQUEMENT dans
 * l'URL : le corps est contrôlé par le client. Pose `req.estSoi`, que exigerPortee honore : la
 * ressource de soi-même n'a pas de portée. (c1a, c2c et c3a l'écrivaient chacun, réunis à R0)
 * Un identifiant illisible n'est jamais « soi » (403) ; avec le droit, il répond 400.
 */
export const exigerDroitOuSoi = (droit, idParam = "id") => (req, res, next) => {
    if (!req.user) return nonConnecte(res);
    const id = lireIdentifiant(req.params[idParam]);
    if (id !== null && id === req.user.id_user) {
        req.estSoi = true;
        return next();
    }
    if (!aDroit(req.user, droit)) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    if (id === null) return identifiantInvalide(res);
    return next();
};

/**
 * Exige un compte du personnel (les huit rôles du personnel, A15) : 403 sinon. Pour les routes
 * qu'aucun droit de la matrice ne nomme mais que l'annexe réserve au personnel — « mes
 * surveillances » (R167) : ce n'est pas un droit qu'on a, c'est une désignation qu'on reçoit.
 * Le service ne rend que les surveillances du compte, jamais celles des autres. (repris de c3a)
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
