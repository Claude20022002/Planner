// Sous-routes privées des livrables, sur le même montage authentifié et CSRF que VSC-15.
import express, { Router } from "express";
import { contexteDe } from "../services/journalSecurite.js";
import { TAILLE_MAX_DOCUMENT, TYPES_FICHIER_DOCUMENT } from "../services/bibliotheque/fichiers.js";
import { autoriserConfiguration, configurerLivrables } from "../services/vieScolaire/configurationLivrablesProjet.js";
import { autoriserEditionEquipe, enregistrerEquipe, lireEquipe, lireMonEquipe, listerEligibles } from "../services/vieScolaire/equipesProjetFiliere.js";
import { estIdentifiant, invalide, projetAbsent } from "../services/vieScolaire/reglesProjetsFiliere.js";
import {
    attesterRendu, autoriserDepotRendu, autoriserRemisePapier, deposerRendu, etagRendu, lireMonRendu, lireOctetsRendu, listerRendus,
} from "../services/vieScolaire/rendusProjetFiliere.js";
import { lireDepot } from "../utils/depotFichier.js";
import { repondreErreur } from "../utils/erreurs.js";
import { normaliserType, TYPES_IMAGES_PDF } from "../utils/fichiers.js";
import { envoyerPieceJointe, preparerPieceJointe } from "../utils/piecesJointesPrivees.js";

const DOCX = TYPES_FICHIER_DOCUMENT.find((type) => type.endsWith(".wordprocessingml.document"));
const PPTX = TYPES_FICHIER_DOCUMENT.find((type) => type.endsWith(".presentationml.presentation"));
const TYPES = {
    fichier: { types: [...TYPES_IMAGES_PDF, DOCX], libelleTypes: "PDF, DOCX, PNG, JPEG ou WebP" },
    presentation: { types: ["application/pdf", PPTX], libelleTypes: "PDF ou PPTX" },
};
for (const regles of Object.values(TYPES)) {
    regles.tailleMax = TAILLE_MAX_DOCUMENT;
    regles.libelle = "20 Mio au plus par fichier";
    regles.tailleLisible = "20 Mio";
    // Le trajet B1 du plan demande environ 419 s pour 20 Mio, avant surcoût.
    regles.delaiLecture = { inactiviteMs: 30_000, totalMs: 600_000, message: "Le dépôt a dépassé le délai.", code: "DEPOT_TROP_LONG" };
}

const lireJson = express.json({ limit: "256kb", inflate: false });
const lireCondition = (req) => ({ siMatch: req.get("If-Match"), siAucun: req.get("If-None-Match") });
const MON_RENDU = "/:id/jalons/:jalon/mon-rendu";
const RENDUS = "/:id/jalons/:jalon/rendus";
const PAPIER = "/:id/jalons/:jalon/rendus-papier";
const EQUIPE = "/:id/equipes/:equipe";
const MON_EQUIPE = "/:id/mon-equipe";

let depotEnCours = false;
const limiterDepotBrut = (req, res, next) => {
    if (Number(req.get("Content-Length")) > TAILLE_MAX_DOCUMENT) return repondreErreur(res, 413, "Fichier : 20 Mio au plus");
    if (depotEnCours) {
        res.set({ "Retry-After": "5", Connection: "close" });
        return repondreErreur(res, 503, "Un dépôt de fichier est en cours. Réessayez.");
    }
    // Express conserve le corps en mémoire jusqu'à la confirmation. Un seul corps lourd par processus.
    depotEnCours = true;
    req.libererDepot = () => { depotEnCours = false; };
    res.once("close", () => {
        if (!req.depotLu) req.libererDepot();
    });
    next();
};

const lireCorpsRendu = (req, res, next) => req.typeAttendu === "lien"
    ? lireJson(req, res, next)
    : limiterDepotBrut(req, res, () => lireDepot(TYPES[req.typeAttendu])(req, res, () => {
        req.depotLu = true;
        next();
    }));

const lireLien = (req) => {
    const lien = req.body?.lien;
    if (typeof lien !== "string" || lien.length > 2048 || !lien.isWellFormed() || !/^https:\/\//i.test(lien)
        || /[\s\\]/u.test(lien)) throw invalide("Saisissez une adresse HTTPS valide.");
    let url;
    try {
        url = new URL(lien);
    } catch {
        throw invalide("Saisissez une adresse HTTPS valide.");
    }
    if (url.username || url.password) throw invalide("L’adresse HTTPS doit être sans identifiants de connexion.");
    return lien;
};

const lireNom = (req) => {
    try {
        return decodeURIComponent(req.get("X-Nom-Fichier") ?? "");
    } catch {
        throw invalide("Le nom du fichier est illisible.");
    }
};

const lirePagination = (req, parametrePage) => ({
    page: parametrePage(req.query.page, 1, 2147483647),
    limite: parametrePage(req.query.limite, 20, 100),
});

export const routesLivrablesProjets = (routePrivee, parametrePage) => {
    const router = Router();
    for (const parametre of ["id", "jalon", "equipe", "rendu"]) {
        router.param(parametre, (req, res, next, valeur) => {
            if (!/^\d+$/.test(valeur) || !estIdentifiant(Number(valeur))) return repondreErreur(res, 404, projetAbsent().message);
            req.params[parametre] = Number(valeur);
            if (parametre === "id") req.idProjet = req.params.id;
            next();
        });
    }
    const avantConfiguration = routePrivee(async (req, _res, next) => {
        await autoriserConfiguration(req.user, req.idProjet);
        next();
    });
    router.patch("/:id/configuration-livrables", avantConfiguration, lireJson, routePrivee(async (req, res) => {
        res.json(await configurerLivrables(req.user, req.idProjet, req.body, contexteDe(req)));
    }));
    router.get("/:id/etudiants-eligibles", routePrivee(async (req, res) => {
        const recherche = req.query.recherche;
        if (recherche !== undefined && (typeof recherche !== "string" || recherche.length > 100 || !recherche.isWellFormed())) {
            throw invalide("La recherche est invalide.");
        }
        res.json(await listerEligibles(req.user, req.idProjet, { ...lirePagination(req, parametrePage), recherche: recherche?.trim() }));
    }));
    router.get(MON_EQUIPE, routePrivee(async (req, res) => res.json(await lireMonEquipe(req.user, req.idProjet))));
    const avantEquipe = routePrivee(async (req, _res, next) => {
        await autoriserEditionEquipe(req.user, req.idProjet, req.params.equipe);
        next();
    });
    const ecrireEquipe = routePrivee(async (req, res) => {
        res.json(await enregistrerEquipe(req.user, req.idProjet, req.params.equipe, req.body, contexteDe(req)));
    });
    router.put(MON_EQUIPE, avantEquipe, lireJson, ecrireEquipe);
    router.get(EQUIPE, routePrivee(async (req, res) => res.json(await lireEquipe(req.user, req.idProjet, req.params.equipe))));
    router.patch(EQUIPE, avantEquipe, lireJson, ecrireEquipe);

    router.get(MON_RENDU, routePrivee(async (req, res) => {
        const resultat = await lireMonRendu(req.user, req.idProjet, req.params.jalon);
        res.set("Access-Control-Expose-Headers", "ETag");
        if (resultat.rendu) res.set("ETag", etagRendu(resultat.rendu));
        res.json(resultat);
    }));
    const avantDepot = routePrivee(async (req, res, next) => {
        req.typeAttendu = await autoriserDepotRendu(req.user, req.idProjet, req.params.jalon, lireCondition(req));
        if (req.typeAttendu === "lien" && normaliserType(req.get("Content-Type")) !== "application/json") {
            throw invalide("Envoyez le lien en JSON.");
        }
        next();
    });
    router.put(MON_RENDU, avantDepot, lireCorpsRendu, routePrivee(async (req, res) => {
        try {
            const typeAttendu = req.typeAttendu;
            const depot = typeAttendu === "lien" ? { lien: lireLien(req) } : {
                fichier: preparerPieceJointe({ nom: lireNom(req), type: req.get("Content-Type"), contenu: req.body }, TYPES[typeAttendu]),
            };
            const rendu = await deposerRendu(req.user, req.idProjet, req.params.jalon, lireCondition(req), { typeAttendu, ...depot }, contexteDe(req));
            res.set({ ETag: etagRendu(rendu), "Access-Control-Expose-Headers": "ETag" }).json(rendu);
        } finally {
            req.body = undefined;
            req.libererDepot?.();
        }
    }));
    router.get(RENDUS, routePrivee(async (req, res) => {
        const etat = req.query.etat;
        if (etat !== undefined && !["rendu", "en_retard", "sans_equipe", "a_rendre"].includes(etat)) throw invalide("L’état est invalide.");
        res.json(await listerRendus(req.user, req.idProjet, req.params.jalon, { ...lirePagination(req, parametrePage), etat }));
    }));
    router.get(`${RENDUS}/:rendu/fichier`, routePrivee(async (req, res) => {
        const fichier = await lireOctetsRendu(req.user, req.idProjet, req.params.jalon, req.params.rendu, contexteDe(req));
        res.set("Access-Control-Expose-Headers", "ETag, Content-Range, Content-Disposition, Accept-Ranges");
        envoyerPieceJointe(req, res, fichier);
    }));
    const avantPapier = routePrivee(async (req, _res, next) => {
        await autoriserRemisePapier(req.user, req.idProjet);
        next();
    });
    router.put(PAPIER, avantPapier, lireJson, routePrivee(async (req, res) => {
        const rendu = await attesterRendu(req.user, req.idProjet, req.params.jalon, req.body, contexteDe(req));
        res.set({ ETag: etagRendu(rendu), "Access-Control-Expose-Headers": "ETag" }).json(rendu);
    }));
    return router;
};
