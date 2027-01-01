// Rôle : routes de l'espace de cours (/api) : gérer les supports, sections, appels, présences et cours étudiant.
/** Routes authentifiées des supports et de l'espace de cours. */
import express from "express";
import { pipeline } from "node:stream/promises";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { lireDepot } from "../utils/depotFichier.js";
import { contexteDe } from "../services/journalSecurite.js";
import { creerSection, lireEspace, modifierSection, ordonnerSections, supprimerSection } from "../services/cours/sections.js";
import { copierSections } from "../services/cours/copieSections.js";
import { ajouterLien, chercherBibliotheque, cibleDuDepot, deposerFichier, epinglerDocument, mesCours, modifierSupport, ouvrirSupport, publierSupport, retirerSupport } from "../services/cours/supports.js";
import { jetonDe } from "../services/cours/studylib.js";
import { lireCorpsNatif, preparerDepot } from "../services/cours/depotSupport.js";
import { visibiliteDepot } from "../services/cours/visibiliteSupport.js";
import { lecteursDuSupport } from "../services/cours/lecturesSupports.js";
import { appelsDeLaClasse, elevesDeLaClasse, exporterPresences } from "../services/presences/historique.js";
import { ecrireMaFiche, lireEnseignantsDuCours, lireMaFiche, verifierEnseignant } from "../services/enseignants/fiche.js";
import { deposerCv, lireCvDuCours, REGLES_CV, retirerCv } from "../services/enseignants/cv.js";
import { annoncesDuCours } from "../services/annonces/annoncesDuCours.js";

/**
 * Espace de cours d'une classe (docs/archives/plans/espace-de-cours.md, § 7). Une classe est désignée par
 * son module et son groupe ; les droits sont vérifiés dans services/cours/droits.js. Les fichiers
 * vont dans StudyLib (dépôt transmis en flux) ou, en chemin natif, dans la Bibliothèque interne
 * (BIB-07a, contrat docs/api/espace-cours.md) : le droit est vérifié avant toute lecture du corps.
 *
 * ADM-01 (annexe adm-01-routes.md, R128 à R147) : chaque route exige un droit nommé avant d'atteindre
 * le service. `espace_cours.lire` (R128, R133, R135, R136, R137, R146, R147) : enseignants et
 * intervenants de la classe, responsables pédagogiques dans leur portée, direction et vie scolaire,
 * observateur dans sa portée, étudiant de la classe. `espace_cours.ecrire` (R129 à R132, R134, R138 à
 * R145) : enseignant de la classe et responsable pédagogique dans sa portée. Le service dit ensuite
 * « cette classe » (404 hors de ses classes, hors de sa portée).
 */
const router = express.Router();

// 30 dépôts par heure et par enseignant (StudyLib a aussi sa limite)
const limiteDepots = createRateLimiter({
    nom: "depots-cours",
    persistant: true,
    windowMs: 60 * 60 * 1000,
    max: 30,
    keyGenerator: (req) => req.user?.id_user ?? null,
    message: "Trop de dépôts en une heure : réessayez plus tard.",
});

const classe = (req) => ({ idCours: req.params.idCours, idGroupe: req.params.idGroupe, jeton: jetonDe(req) });
const section = (req) => ({ idSection: req.params.id, jeton: jetonDe(req) });
const depot = (cible) => [
    limiteDepots,
    preparerDepot(async (req) => {
        const autorisee = await cibleDuDepot(req.user, cible(req));
        return { ...autorisee, visible: visibiliteDepot(req.originalUrl) };
    }),
    lireCorpsNatif,
];
const lirePdfCv = lireDepot(REGLES_CV);
const reserverAuxEnseignants = planification((req, _res, next) => {
    verifierEnseignant(req.user);
    next();
});

// ── Espace d'une classe ────────────────────────────────────────────────
router.get("/classes/:idCours/:idGroupe/supports", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.json(await lireEspace(req.user, req.params.idCours, req.params.idGroupe));
}));
router.post("/classes/:idCours/:idGroupe/sections", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.status(201).json(await creerSection(req.user, req.params.idCours, req.params.idGroupe, req.body));
}));
router.post("/classes/:idCours/:idGroupe/sections/copie", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.json(await copierSections(req.user, req.params.idCours, req.params.idGroupe, req.body));
}));
router.put("/classes/:idCours/:idGroupe/sections/ordre", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    await ordonnerSections(req.user, req.params.idCours, req.params.idGroupe, req.body?.ids);
    res.status(204).end();
}));
// Ajouts sans section choisie : dans « Général »
router.post("/classes/:idCours/:idGroupe/fichiers", authenticateToken, exigerDroit("espace_cours.ecrire"), ...depot(classe), planification(async (req, res) => {
    res.status(201).json(await deposerFichier(req, classe(req)));
}));
router.post("/classes/:idCours/:idGroupe/liens", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.status(201).json(await ajouterLien(req.user, classe(req), req.body));
}));
// Recherche des documents de la Bibliothèque à épingler (lot E-9)
router.get("/classes/:idCours/:idGroupe/bibliotheque", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.json(await chercherBibliotheque(req.user, classe(req), req.query.q));
}));
router.post("/classes/:idCours/:idGroupe/bibliotheque", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.status(201).json(await epinglerDocument(req.user, classe(req), req.body));
}));

// ── Appel de la classe (lot E-6) ───────────────────────────────────────
router.get("/classes/:idCours/:idGroupe/appels", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.json(await appelsDeLaClasse(req.user, req.params.idCours, req.params.idGroupe));
}));
router.get("/classes/:idCours/:idGroupe/eleves", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.json(await elevesDeLaClasse(req.user, req.params.idCours, req.params.idGroupe));
}));
router.get("/classes/:idCours/:idGroupe/presences.csv", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    const { nom, contenu } = await exporterPresences(req.user, req.params.idCours, req.params.idGroupe, contexteDe(req));
    res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nom}"`, "Cache-Control": "no-store" }).send(contenu);
}));

// ── Sections ───────────────────────────────────────────────────────────
router.put("/sections-cours/:id", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.json(await modifierSection(req.user, req.params.id, req.body));
}));
router.delete("/sections-cours/:id", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    await supprimerSection(req.user, req.params.id);
    res.status(204).end();
}));
router.post("/sections-cours/:id/fichiers", authenticateToken, exigerDroit("espace_cours.ecrire"), ...depot(section), planification(async (req, res) => {
    res.status(201).json(await deposerFichier(req, section(req)));
}));
router.post("/sections-cours/:id/liens", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.status(201).json(await ajouterLien(req.user, section(req), req.body));
}));
router.post("/sections-cours/:id/bibliotheque", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.status(201).json(await epinglerDocument(req.user, section(req), req.body));
}));

// ── Supports ───────────────────────────────────────────────────────────
router.put("/supports-cours/:id", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.json(await modifierSupport(req.user, req.params.id, req.body));
}));
router.delete("/supports-cours/:id", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    await retirerSupport(req.user, jetonDe(req), req.params.id, contexteDe(req));
    res.status(204).end();
}));
router.post("/supports-cours/:id/publier", authenticateToken, exigerDroit("espace_cours.ecrire"), planification(async (req, res) => {
    res.json(await publierSupport(req.user, jetonDe(req), req.params.id, contexteDe(req)));
}));
// Le site ouvre l'adresse rendue ; l'application aussi (pas de redirection : le lien signé expire vite)
router.get("/supports-cours/:id/ouvrir", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json({ url: await ouvrirSupport(req.user, req.params.id) });
}));
router.post("/supports-cours/:id/ouvrir", authenticateToken, planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json({ url: await ouvrirSupport(req.user, req.params.id, { suivre: true }) });
}));
router.get("/supports-cours/:id/lecteurs", authenticateToken, planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await lecteursDuSupport(req.user, req.params.id));
}));

// ── Étudiant ───────────────────────────────────────────────────────────
router.get("/etudiant/cours", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await mesCours(req.user));
}));
router.get("/etudiant/cours/:idCours/enseignants", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await lireEnseignantsDuCours(req.user, req.params.idCours));
}));
router.get("/etudiant/cours/:idCours/enseignants/:idUser/cv", authenticateToken, planification(async (req, res) => {
    res.set("Cache-Control", "no-store");
    const flux = await lireCvDuCours(req.user, req.params.idCours, req.params.idUser);
    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="cv.pdf"',
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox",
    });
    await pipeline(flux, res);
}));
router.get("/etudiant/cours/:idCours/annonces", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    const { id_groupe: groupe } = req.query;
    const limite = typeof req.query.limite === "string" && /^\d+$/.test(req.query.limite) ? req.query.limite : undefined;
    res.set("Cache-Control", "no-store").json(await annoncesDuCours(req.user, req.params.idCours, { groupe, limite }));
}));

// ── Fiche du compte enseignant ─────────────────────────────────────────
router.get("/moi/fiche-enseignant", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await lireMaFiche(req.user));
}));
router.put("/moi/fiche-enseignant", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await ecrireMaFiche(req.user, req.body));
}));
// Même limite que les autres dépôts (30 par heure et par compte), avant la lecture du corps
router.put("/moi/fiche-enseignant/cv", authenticateToken, exigerDroit("espace_cours.lire"), reserverAuxEnseignants, limiteDepots, lirePdfCv, planification(async (req, res) => {
    const resultat = await deposerCv(req.user, { contenu: req.body, type: req.get("Content-Type"), nom: "cv.pdf" });
    res.set("Cache-Control", "no-store").json(resultat);
}));
router.delete("/moi/fiche-enseignant/cv", authenticateToken, exigerDroit("espace_cours.lire"), planification(async (req, res) => {
    await retirerCv(req.user);
    res.set("Cache-Control", "no-store").status(204).end();
}));

export default router;
