// Lecture bornée d'un dépôt HTTP, après les gardes de connexion de la route.
import express from "express";
import { normaliserType } from "./fichiers.js";
import { repondreErreur } from "./erreurs.js";

/** Lit un fichier brut. Les clients JSON du Studio peuvent envoyer un objet vide sans support. */
export const lireDepot = ({
    types, tailleMax, libelle, messageTypeRefuse = `Format refusé : ${libelle}`,
    facultatif = false, taillePourType = () => tailleMax,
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
    return lire(req, res, (erreur) => {
        if (erreur?.status === 413) return repondreErreur(res, 413, `Fichier trop volumineux : ${libelle}`);
        if (erreur || !Buffer.isBuffer(req.body) || !req.body.length) return repondreErreur(res, 400, "Fichier illisible");
        return next();
    });
};
