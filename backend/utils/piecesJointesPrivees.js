// Validation et transport des affiches et pièces jointes privées stockées en base.
import { createHash } from "node:crypto";
import { ErreurMetier } from "../services/planning/enseignements.js";
import { enTetesTelechargement, LIBELLE_TYPES_IMAGES_PDF, TYPES_IMAGES_PDF, verifierFichier } from "./fichiers.js";

export const REGLES_PIECE_JOINTE = {
    types: TYPES_IMAGES_PDF,
    tailleMax: 5 * 1024 * 1024,
    libelle: "5 Mio au plus par fichier",
    tailleLisible: "5 Mio",
    libelleTypes: LIBELLE_TYPES_IMAGES_PDF,
};

export const ATTRIBUTS_PIECE_JOINTE = ["rang", "nom", "type_mime", "taille"];
export const metadonneesPieceJointe = ({ rang, nom, type_mime, taille }) => ({ rang, nom, type: type_mime, taille });

export const preparerPieceJointe = (depot, regles = REGLES_PIECE_JOINTE) => {
    if (typeof depot.nom !== "string" || !depot.nom.trim()) throw new ErreurMetier("Indiquez le nom du fichier.", 400);
    const fichier = verifierFichier(depot, regles);
    fichier.nom = fichier.nom.toWellFormed();
    fichier.empreinte = createHash("sha256").update(fichier.contenu).digest("hex");
    return fichier;
};

/** Répond avec la représentation autorisée, entière ou en une plage. */
export const envoyerPieceJointe = (req, res, fichier) => {
    const etag = `"${fichier.empreinte}"`;
    const condition = req.get("If-Range");
    res.set({ ...enTetesTelechargement(fichier), ETag: etag, "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff" });
    const plage = /^bytes=(?:\d+-\d*|-\d+)$/i.test(req.get("Range") ?? "") && (!condition || condition === etag)
        ? req.range(fichier.taille)
        : null;
    if (plage === -1) {
        return res.status(416).set({ "Content-Range": `bytes */${fichier.taille}`, "Content-Length": "0" }).end();
    }
    if (Array.isArray(plage) && plage.length === 1) {
        const [{ start, end }] = plage;
        res.status(206).set({
            "Content-Range": `bytes ${start}-${end}/${fichier.taille}`, "Content-Length": String(end - start + 1),
        });
        return res.end(fichier.contenu.subarray(start, end + 1));
    }
    return res.end(fichier.contenu);
};
