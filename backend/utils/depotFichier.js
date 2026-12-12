// Lecture bornée d'un dépôt HTTP, après les gardes de connexion de la route.
import express from "express";
import { normaliserType } from "./fichiers.js";
import { repondreErreur } from "./erreurs.js";

/** Surveille la lecture brute. À l'expiration, la fermeture HTTP libère le corps partiel d'Express. */
const surveillerLecture = (req, res, { inactiviteMs, totalMs, message, code }) => {
    let terminee = false;
    const terminer = () => {
        if (terminee) return false;
        terminee = true;
        clearTimeout(inactivite);
        clearTimeout(total);
        req.off("data", progresser);
        res.off("close", terminer);
        return true;
    };
    const expirer = () => {
        if (!terminer() || res.destroyed) return;
        req.pause();
        res.set("Connection", "close");
        repondreErreur(res, 408, message, { code });
    };
    const inactivite = setTimeout(expirer, inactiviteMs);
    const total = setTimeout(expirer, totalMs);
    const progresser = (octets) => {
        if (octets.length) inactivite.refresh();
    };
    res.once("close", terminer);
    req.on("data", progresser);
    return terminer;
};

/** Lit un fichier brut. Les clients JSON du Studio peuvent envoyer un objet vide sans support. */
export const lireDepot = ({
    types, tailleMax, libelle, messageTypeRefuse = `Format refusé : ${libelle}`,
    facultatif = false, taillePourType = () => tailleMax, delaiLecture,
}) => (req, res, next) => {
    const type = normaliserType(req.get("Content-Type"));
    const aUnCorps = Number(req.get("Content-Length")) > 0 || Boolean(req.get("Transfer-Encoding"));
    if (facultatif && type === "application/json" && req.body?.constructor === Object && Object.keys(req.body).length === 0) return next();
    if (!aUnCorps) {
        if (facultatif) return next();
        return repondreErreur(res, 400, "Fichier vide");
    }
    if (!types.includes(type)) return repondreErreur(res, 400, messageTypeRefuse);
    const limite = taillePourType(type);
    const lire = express.raw({ type: () => true, limit: limite, inflate: false });
    const terminer = delaiLecture && surveillerLecture(req, res, delaiLecture);
    return lire(req, res, (erreur) => {
        if (terminer && (!terminer() || res.destroyed)) {
            req.body = null;
            return;
        }
        if (erreur?.status === 413) return repondreErreur(res, 413, `Fichier trop volumineux : ${libelle}`);
        if (erreur || !Buffer.isBuffer(req.body) || !req.body.length) return repondreErreur(res, 400, "Fichier illisible");
        return next();
    });
};
