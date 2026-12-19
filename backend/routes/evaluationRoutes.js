// Routes privées de gestion et de saisie des évaluations du supérieur.
import { json, Router } from "express";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { listerCandidats } from "../services/evaluations/candidats.js";
import { creerContexte, lireContexte, listerContextes } from "../services/evaluations/contextes.js";
import { actualiserEffectif, listerEffectif } from "../services/evaluations/effectif.js";
import { accorderMandat, listerMandats, listerMesMandats, retirerMandat } from "../services/evaluations/mandats.js";
import { creerMaquette, lireMaquette } from "../services/evaluations/maquettes.js";
import { lireSaisieMandat, saisirNote } from "../services/evaluations/notes.js";
import { deliberer, lireDeliberation } from "../services/evaluations/deliberation.js";
import { lirePublicationEtudiant, listerEpreuvesEtudiant, listerPublicationsEtudiant } from "../services/evaluations/etudiant.js";
import { designerMembre, listerJury, retirerMembre } from "../services/evaluations/jury.js";
import { ouvrirCorrection, publier, rouvrirAvantPublication } from "../services/evaluations/publication.js";
import { ouvrirSaisie, remettreMandat, verrouillerSaisie } from "../services/evaluations/remises.js";
import { ajouterType, initialiserCatalogue, lireCatalogue, listerTypesActifs, modifierType } from "../services/evaluations/typesEpreuves.js";
import { identifiant, introuvable } from "../services/evaluations/validation.js";
import { repondreErreur } from "../utils/erreurs.js";
import { planification } from "../utils/erreursPlanning.js";

export const MONTAGE_EVALUATIONS = "/api/evaluations";
export const CHEMIN_EVALUATIONS = /^\/api\/evaluations(?:\/|$)/i;
export const evaluationsPrivees = (_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
};

const router = Router();
const lireJson = json({ limit: "256kb" });

function idRoute(valeur) {
    try {
        return identifiant(valeur);
    } catch {
        throw introuvable();
    }
}

const id = (req) => idRoute(req.params.contexte);
const mandat = (req) => idRoute(req.params.mandat);
const lire = (droit, operation) => [exigerDroit(droit), planification(async (req, res) => {
    res.json(await operation(req));
})];
const ecrire = (droit, operation, statut = 200) => [
    exigerDroit(droit), lireJson, planification(async (req, res) => {
        const resultat = await operation(req);
        res.status(statut === 200 && resultat?.enregistre === false ? 409 : statut).json(resultat);
    }),
];

router.get("/contextes", ...lire("notes.lire.gestion", (req) => listerContextes(req.user, req.query)));
router.post("/contextes", ...ecrire("notes.maquette.ecrire", (req) => creerContexte(req.user, req.body), 201));
router.get("/contextes/:contexte", ...lire("notes.lire.gestion", (req) => lireContexte(req.user, "notes.lire.gestion", id(req))));
router.get("/contextes/:contexte/candidats", planification(async (req, res) => {
    res.json(await listerCandidats(req.user, id(req), req.query));
}));
router.get("/contextes/:contexte/maquette", ...lire("notes.lire.gestion", async (req) =>
    lireMaquette(await lireContexte(req.user, "notes.lire.gestion", id(req)))));
router.get("/contextes/:contexte/types-epreuve", ...lire("notes.maquette.ecrire", async (req) => {
    await lireContexte(req.user, "notes.maquette.ecrire", id(req));
    return listerTypesActifs();
}));
router.get("/types-epreuve", ...lire("parametres.modifier", (req) => lireCatalogue(req.user)));
router.post("/types-epreuve", ...ecrire("parametres.modifier", (req) => ajouterType(req.user, req.body), 201));
router.post("/types-epreuve/initialisation", ...ecrire("parametres.modifier", (req) => initialiserCatalogue(req.user, req.body)));
router.put("/types-epreuve/:type", ...ecrire("parametres.modifier", (req) => modifierType(req.user, idRoute(req.params.type), req.body)));
router.post("/contextes/:contexte/maquette", ...ecrire("notes.maquette.ecrire", (req) => creerMaquette(req.user, id(req), req.body), 201));
router.get("/contextes/:contexte/effectif", ...lire("notes.lire.gestion", (req) => listerEffectif(req.user, id(req), req.query)));
router.post("/contextes/:contexte/effectif", ...ecrire("notes.effectif.ecrire", (req) => actualiserEffectif(req.user, id(req), req.body)));

router.get("/mes-mandats", ...lire("notes.saisir", (req) => listerMesMandats(req.user, req.query)));
router.get("/contextes/:contexte/mandats", ...lire("notes.lire.gestion", (req) => listerMandats(req.user, id(req), req.query)));
router.post("/contextes/:contexte/mandats", ...ecrire("notes.mandats.gerer", (req) => accorderMandat(req.user, id(req), req.body), 201));
router.post("/contextes/:contexte/mandats/:mandat/retrait", ...ecrire("notes.mandats.gerer", (req) =>
    retirerMandat(req.user, id(req), mandat(req), req.body)));
router.get("/contextes/:contexte/mandats/:mandat/notes", ...lire("notes.saisir", (req) =>
    lireSaisieMandat(req.user, id(req), mandat(req), req.query)));
router.put("/contextes/:contexte/mandats/:mandat/notes/:inscription", ...ecrire("notes.saisir", (req) =>
    saisirNote(req.user, id(req), mandat(req), idRoute(req.params.inscription), req.body)));
router.post("/contextes/:contexte/mandats/:mandat/remise", ...ecrire("notes.remettre", (req) =>
    remettreMandat(req.user, id(req), mandat(req), req.body)));
router.post("/contextes/:contexte/ouvrir", ...ecrire("notes.saisie.ouvrir", (req) => ouvrirSaisie(req.user, id(req), req.body)));
router.post("/contextes/:contexte/verrouiller", ...ecrire("notes.saisie.verrouiller", (req) => verrouillerSaisie(req.user, id(req), req.body)));

router.get("/contextes/:contexte/jury", ...lire("notes.lire.gestion", (req) => listerJury(req.user, id(req), req.query)));
router.post("/contextes/:contexte/jury", ...ecrire("notes.jury.designer", (req) => designerMembre(req.user, id(req), req.body), 201));
router.post("/contextes/:contexte/jury/:membre/retrait", ...ecrire("notes.jury.designer", (req) =>
    retirerMembre(req.user, id(req), idRoute(req.params.membre), req.body)));
router.get("/contextes/:contexte/deliberation", ...lire("notes.jury.deliberer", (req) => lireDeliberation(req.user, id(req))));
router.post("/contextes/:contexte/deliberation", ...ecrire("notes.jury.deliberer", (req) => deliberer(req.user, id(req), req.body)));
router.post("/contextes/:contexte/publication", ...ecrire("notes.jury.publier", (req) => publier(req.user, id(req), req.body)));
router.post("/contextes/:contexte/reouverture", ...ecrire("notes.jury.deliberer", (req) => rouvrirAvantPublication(req.user, id(req), req.body)));
router.post("/contextes/:contexte/correction", ...ecrire("notes.correction.ouvrir", (req) => ouvrirCorrection(req.user, id(req), req.body)));
router.get("/mes-publications", ...lire("notes.lire.siennes", (req) => listerPublicationsEtudiant(req.user, req.query)));
router.get("/mes-publications/:contexte", ...lire("notes.lire.siennes", (req) => lirePublicationEtudiant(req.user, id(req))));
router.get("/mes-epreuves", ...lire("notes.lire.siennes", (req) => listerEpreuvesEtudiant(req.user, req.query)));

router.use((_req, _res, next) => next(introuvable()));
// Ni le parseur ni les erreurs SQL ne doivent propager le corps ou une valeur de note au journal.
router.use((erreur, _req, res, next) => {
    if (erreur.type === "entity.too.large") return repondreErreur(res, 413, "Corps de requête trop volumineux.");
    if (erreur.status >= 400 && erreur.status < 500) return repondreErreur(res, erreur.status, "Requête d'évaluation invalide.");
    return next(new Error("Service des évaluations indisponible."));
});

export default router;
