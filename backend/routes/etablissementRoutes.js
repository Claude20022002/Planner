// Rôle : routes de l'établissement (/api/etablissement) : lire publiquement l'identité et permettre à l'administration de gérer la configuration et le logo.
import express from "express";
import { lireDepot } from "../utils/depotFichier.js";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { contexteDe, journaliser } from "../services/journalSecurite.js";
import { creerSignature, modifierSignature, signaturesDeLEcole } from "../services/annonces/signatures.js";
import { enregistrerLogo, identiteComplete, identitePublique, lireLogo, modifierIdentite, retirerLogo, TAILLE_LOGO_MAX, TYPES_LOGO } from "../services/etablissement/identite.js";

/**
 * Identité et marque de l'école (D-21, lots ME-1 et ME-11) :
 *   GET    /etablissement        public : nom, nom court, nom du produit, couleurs, version du logo
 *   GET    /etablissement/logo   public : l'image (PNG, JPEG ou WebP)
 *   GET    /etablissement/configuration   direction en lecture, administrateur système (ADM-01, R150)
 *   PUT    /etablissement        administrateur système : nom, couleurs, expéditeur, modèle d'EDT
 *   PUT    /etablissement/logo   administrateur système : corps = l'image, 512 Ko au plus
 *   DELETE /etablissement/logo   administrateur système
 * Le public n'y lit que ce qu'affiche déjà la page de connexion. L'identité de l'école ne
 * s'écrit qu'avec `etablissement.ecrire` (SYS) ; la direction n'a que `etablissement.lire`.
 */
const router = express.Router();
const lecture = [authenticateToken, exigerDroit("etablissement.lire")];
const ecriture = [authenticateToken, exigerDroit("etablissement.ecrire")];

router.get("/etablissement", planification(async (req, res) => {
    res.set("Cache-Control", "public, max-age=60").json(await identitePublique());
}));

router.get("/etablissement/logo", planification(async (req, res) => {
    const logo = await lireLogo();
    if (!logo) return res.status(404).json({ message: "Pas de logo", code: "SANS_LOGO" });
    // L'adresse porte ?v=<version> : l'image peut se garder une journée, elle change avec sa version
    res.set({ "Content-Type": logo.type, "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" });
    return res.send(logo.contenu);
}));

router.get("/etablissement/configuration", ...lecture, planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await identiteComplete());
}));

router.get("/etablissement/signatures", ...lecture, planification(async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ data: await signaturesDeLEcole() });
}));

router.post("/etablissement/signatures", ...ecriture, planification(async (req, res) => {
    const signature = await creerSignature(req.body ?? {});
    await journaliser(contexteDe(req), { evenement: "identite_ecole_modifiee", acteur: req.user, id_user: req.user.id_user, details: { champs: ["signatures"], action: "creation" } });
    res.status(201).json(signature);
}));

router.put("/etablissement/signatures/:id", ...ecriture, planification(async (req, res) => {
    const signature = await modifierSignature(Number(req.params.id), req.body ?? {});
    await journaliser(contexteDe(req), { evenement: "identite_ecole_modifiee", acteur: req.user, id_user: req.user.id_user, details: { champs: ["signatures"], action: "modification" } });
    res.json(signature);
}));

router.put("/etablissement", ...ecriture, planification(async (req, res) => {
    const resultat = await modifierIdentite(req.body ?? {});
    await journaliser(contexteDe(req), { evenement: "identite_ecole_modifiee", acteur: req.user, id_user: req.user.id_user, details: { champs: Object.keys(req.body ?? {}) } });
    res.json(resultat);
}));

router.put(
    "/etablissement/logo",
    ...ecriture,
    lireDepot({ types: [...TYPES_LOGO, "application/octet-stream"], tailleMax: TAILLE_LOGO_MAX, libelle: "logo de 512 Ko au plus" }),
    planification(async (req, res) => {
        const resultat = await enregistrerLogo(req.body, req.get("Content-Type"));
        await journaliser(contexteDe(req), { evenement: "identite_ecole_modifiee", acteur: req.user, id_user: req.user.id_user, details: { champs: ["logo"] } });
        res.json(resultat);
    })
);

router.delete("/etablissement/logo", ...ecriture, planification(async (req, res) => {
    const resultat = await retirerLogo();
    await journaliser(contexteDe(req), { evenement: "identite_ecole_modifiee", acteur: req.user, id_user: req.user.id_user, details: { champs: ["logo"], retire: true } });
    res.json(resultat);
}));

export default router;
