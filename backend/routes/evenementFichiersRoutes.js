// Dépôts bruts et téléchargements privés d'une affiche ou d'une pièce du calendrier.
import { Router } from "express";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { lireDepot } from "../utils/depotFichier.js";
import { enTetesTelechargement } from "../utils/fichiers.js";
import { planification } from "../utils/erreursPlanning.js";
import { repondreErreur } from "../utils/erreurs.js";
import { contexteDe } from "../services/journalSecurite.js";
import {
    autoriserDepot, deposerFichierEvenement, fichiersDeLEvenement, lireFichierEvenement, reglesDepot, retirerFichierEvenement,
} from "../services/calendrier/fichiersEvenement.js";

export const CHEMIN_FICHIERS_EVENEMENT = /^\/api\/evenements\/[^/]+\/fichiers(?:\/[^/]+)?\/?$/i;
const router = Router();
const LISTE = "/:id/fichiers";
const FICHIER = `${LISTE}/:rang`;

router.param("id", (req, res, next, valeur) => {
    const id = Number(valeur);
    if (!/^\d+$/.test(valeur) || id < 1 || id > 2147483647) return repondreErreur(res, 404, "Événement ou fichier introuvable");
    req.idEvenement = id;
    next();
});

router.param("rang", (req, res, next, valeur) => {
    if (!/^[0-5]$/.test(valeur)) return repondreErreur(res, 400, "Choisissez le rang de l’affiche ou d’une des cinq pièces.");
    req.rangFichier = Number(valeur);
    next();
});

const lecteurs = [0, 1].map((rang) => {
    const regles = reglesDepot(rang);
    return lireDepot({ ...regles, messageTypeRefuse: `Fichier : ${regles.libelleTypes} seulement` });
});

router.get(LISTE, planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store").json(await fichiersDeLEvenement(req.user, req.idEvenement));
}));

/** Répond avec la représentation autorisée, entière ou en une plage. */
export const envoyerFichierEvenement = (req, res, fichier) => {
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

router.get(FICHIER, planification(async (req, res) => {
    const fichier = await lireFichierEvenement(req.user, req.idEvenement, req.rangFichier);
    envoyerFichierEvenement(req, res, fichier);
}));

router.put(
    FICHIER,
    requireAdmin,
    planification(async (req, res, next) => {
        await autoriserDepot(req.user, req.idEvenement);
        next();
    }),
    (req, res, next) => lecteurs[Number(req.rangFichier > 0)](req, res, next),
    planification(async (req, res) => {
        const depot = { contenu: req.body, type: req.get("Content-Type"), nom: req.query.nom };
        res.json(await deposerFichierEvenement(req.user, req.idEvenement, req.rangFichier, depot, contexteDe(req)));
    }),
);

router.delete(FICHIER, requireAdmin, planification(async (req, res) => {
    await retirerFichierEvenement(req.user, req.idEvenement, req.rangFichier, contexteDe(req));
    res.status(204).end();
}));

export default router;
