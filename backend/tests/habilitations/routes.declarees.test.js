// ADM-01 (plan adm-01-routes-declarees.md) : chaque route montée exige un droit nommé de matrice.js,
// ou figure dans une liste blanche justifiée. Les gardes du serveur sont marquées ici, par
// jest.unstable_mockModule, sans modifier le serveur ; l'aide parcourt la pile d'Express.
import { jest } from "@jest/globals";
import express from "express";
import { fichiersDesRouteurs, marquer, parcourirApp } from "./aides/parcoursRoutes.js";
import { ADAPTATEURS, FICHIERS_ADAPTATEURS } from "./routesDeclarees/adaptateurs.js";
import { PUBLIQUES } from "./routesDeclarees/publiques.js";
import { SOI_1 } from "./routesDeclarees/soi-1.js";
import { SOI_2 } from "./routesDeclarees/soi-2.js";
import { TECHNIQUES } from "./routesDeclarees/techniques.js";

const hab = await import("../../middleware/habilitationMiddleware.js");
const role = await import("../../middleware/roleMiddleware.js");
const acces = await import("../../middleware/accessMiddleware.js");
const planning = await import("../../services/planning/droits.js");
const { authenticateToken } = await import("../../middleware/authMiddleware.js");
const { DROITS } = await import("../../services/habilitations/matrice.js");

// Une fabrique de garde rend une garde marquée ; les gardes déjà construites sont marquées sur place
const fabrique = (f, nature, droitsDe = () => []) => (...args) => marquer(f(...args), nature, droitsDe(args));
const premier = ([droit]) => [droit];
marquer(authenticateToken, "session");
// Ancien contrôle : les adaptateurs du lot a (conception ADM-01, § 5), retirés au lot f
for (const garde of [role.requireAdmin, role.requireEnseignant, role.requireEtudiant, planning.requireAdminOuResponsable]) marquer(garde, "ancien");
jest.unstable_mockModule("../../middleware/habilitationMiddleware.js", () => ({
    ...hab,
    exigerDroit: fabrique(hab.exigerDroit, "droit", premier),
    exigerDroitParmi: fabrique(hab.exigerDroitParmi, "droit", (droits) => droits),
    exigerDroitOuSoi: fabrique(hab.exigerDroitOuSoi, "droit", premier),
    exigerPortee: fabrique(hab.exigerPortee, "droit", premier),
    exigerSoi: fabrique(hab.exigerSoi, "soi"),
    exigerPersonnel: fabrique(hab.exigerPersonnel, "personnel"),
}));
jest.unstable_mockModule("../../middleware/roleMiddleware.js", () => ({
    ...role,
    requireRole: fabrique(role.requireRole, "ancien"),
    requireOwnResourceOrAdmin: fabrique(role.requireOwnResourceOrAdmin, "ancien"),
}));
jest.unstable_mockModule("../../middleware/accessMiddleware.js", () => ({
    ...acces,
    requireGroupAccess: fabrique(acces.requireGroupAccess, "ancien"),
    requireSelfOrStaff: fabrique(acces.requireSelfOrStaff, "ancien"),
}));

jest.unstable_mockModule("../../services/planning/droits.js", () => ({
    ...planning,
    autoriserFiliere: fabrique(planning.autoriserFiliere, "ancien"),
}));

const CATEGORIES = ["publique", "soi", "adaptateur", "technique"];
const aLaNature = (decl, ...natures) => decl.gardes.some((g) => natures.includes(g.nature));

/** Exigences du § 4.2, fautes du § 4.3. `liste` : groupes { categorie, raison, routes: [clé…] }. */
const controler = ({ declarations, montages }, liste, { droitsConnus, fichiersAdaptateurs }) => {
    const fautes = [];
    if (declarations.length === 0) return ["aucune route lue : la pile d'Express n'est plus lisible par l'aide"];
    const parCle = new Map();
    for (const decl of declarations) parCle.set(decl.cle, [...(parCle.get(decl.cle) ?? []), decl]);
    const cles = new Set([...parCle.keys(), ...montages.map((m) => m.cle)]);
    const entrees = new Map();
    for (const { categorie, raison, routes } of liste) {
        for (const cle of routes) {
            if (entrees.has(cle)) fautes.push(`${cle} : deux fois dans la liste blanche`);
            entrees.set(cle, { categorie, raison });
            if (!CATEGORIES.includes(categorie)) fautes.push(`${cle} : catégorie inconnue « ${categorie} »`);
            if (!raison?.trim()) fautes.push(`${cle} : entrée sans raison`);
            if (!cles.has(cle)) fautes.push(`${cle} : entrée de la liste blanche sans route, à retirer`);
        }
    }
    for (const [cle, decls] of parCle) {
        const ou = `${cle} (${[...new Set(decls.map((d) => d.fichier))].join(", ")})`;
        for (const g of decls.flatMap((d) => d.gardes)) {
            for (const droit of g.droits) if (!droitsConnus.includes(droit)) fautes.push(`${ou} : droit inconnu de matrice.js « ${droit} »`);
        }
        const entree = entrees.get(cle);
        const parDroit = decls.every((d) => d.finale && aLaNature(d, "droit", "personnel"));
        if (parDroit) {
            if (entree) fautes.push(`${ou} : exige déjà un droit nommé, retirer son entrée de la liste blanche`);
            continue;
        }
        if (!entree) {
            fautes.push(`${ou} : ni droit nommé de matrice.js, ni entrée de la liste blanche. Ajouter exigerDroit("…") ou une entrée justifiée`);
            continue;
        }
        const avecSession = decls.filter((d) => aLaNature(d, "session")).length;
        if (entree.categorie === "publique" && avecSession > 0) fautes.push(`${ou} : entrée « publique » d'une route en session`);
        if (entree.categorie === "soi" && avecSession < decls.length) fautes.push(`${ou} : entrée « soi » d'une route sans session`);
        if (entree.categorie === "technique" && decls.some((d) => d.finale)) fautes.push(`${ou} : entrée « technique » d'une route qui répond`);
        if (entree.categorie === "adaptateur") {
            if (!decls.every((d) => aLaNature(d, "ancien"))) fautes.push(`${ou} : entrée « adaptateur » d'une route sans ancien contrôle`);
            if (!decls.every((d) => fichiersAdaptateurs.includes(d.fichier))) fautes.push(`${ou} : entrée « adaptateur » hors des fichiers autorisés`);
        }
    }
    for (const { cle, fichier } of montages) {
        const entree = entrees.get(cle);
        if (!entree) fautes.push(`${cle} (${fichier}) : montage technique absent de la liste blanche`);
        else if (entree.categorie !== "technique") fautes.push(`${cle} : un montage ne peut être que « technique »`);
    }
    return fautes;
};

// ---- Preuve que le contrôle mord, sur de petites apps d'essai (aucune route de Planner touchée)
const garde = (nature, ...droits) => marquer((req, res, next) => next(), nature, droits);
const repond = (req, res) => res.end();
const options = { droitsConnus: ["compte.soi", "comptes.lire"], fichiersAdaptateurs: ["ancien.js"] };
const essai = (construire, liste = [], fichiers = new Map()) => {
    const app = express();
    construire(app, fichiers);
    return controler(parcourirApp(app, { fichierDe: (r) => fichiers.get(r) ?? null }), liste, options);
};
const routeur = (fichiers, nom, construire) => {
    const r = express.Router();
    construire(r);
    fichiers.set(r, nom);
    return r;
};

describe("le contrôle des routes déclarées, sur des apps d'essai", () => {
    test("une route nouvelle sans déclaration échoue et se nomme", () => {
        const fautes = essai((app, f) => app.use("/api/x", routeur(f, "x.js", (r) => r.post("/:id", garde("session"), repond))));
        expect(fautes).toEqual([expect.stringContaining("POST /api/x/:id (x.js) : ni droit nommé de matrice.js")]);
    });
    test("un droit nommé connu suffit ; un droit inconnu échoue", () => {
        expect(essai((app) => app.get("/a", garde("session"), garde("droit", "comptes.lire"), repond))).toEqual([]);
        expect(essai((app) => app.get("/a", garde("droit", "inexistant"), repond))).toEqual([expect.stringContaining("droit inconnu de matrice.js « inexistant »")]);
    });
    test("une garde montée sur /a couvre /a/x, pas /b", () => {
        const fautes = essai((app) => {
            app.use("/a", garde("droit", "compte.soi"));
            app.get("/a/x", repond);
            app.get("/b", repond);
        });
        expect(fautes).toEqual([expect.stringMatching(/^GET \/b \(app\.js\) : ni droit/)]);
    });
    test("une entrée sans route, ou d'une route déjà couverte, échoue", () => {
        const liste = [{ categorie: "soi", raison: "essai", routes: ["GET /disparue", "GET /a"] }];
        const fautes = essai((app) => app.get("/a", garde("droit", "compte.soi"), repond), liste);
        expect(fautes).toEqual([
            expect.stringContaining("GET /disparue : entrée de la liste blanche sans route"),
            expect.stringContaining("GET /a (app.js) : exige déjà un droit nommé"),
        ]);
    });
    test("adaptateur : seulement dans un fichier autorisé, et avec l'ancien contrôle", () => {
        const liste = [{ categorie: "adaptateur", raison: "adaptateur jusqu'au lot f", routes: ["GET /v/a", "GET /n/a", "GET /v/b"] }];
        const fautes = essai((app, f) => {
            app.use("/v", routeur(f, "ancien.js", (r) => r.get("/a", garde("ancien"), repond).get("/b", garde("session"), repond)));
            app.use("/n", routeur(f, "nouveau.js", (r) => r.get("/a", garde("ancien"), repond)));
        }, liste);
        expect(fautes).toEqual([
            expect.stringContaining("GET /v/b (ancien.js) : entrée « adaptateur » d'une route sans ancien contrôle"),
            expect.stringContaining("GET /n/a (nouveau.js) : entrée « adaptateur » hors des fichiers autorisés"),
        ]);
    });
    test("publique sans session, soi avec session, catégorie et raison exigées", () => {
        const liste = [
            { categorie: "publique", raison: "essai", routes: ["GET /p"] },
            { categorie: "soi", raison: "", routes: ["GET /s"] },
            { categorie: "autre", raison: "essai", routes: ["GET /q"] },
        ];
        const fautes = essai((app) => app.get("/p", garde("session"), repond).get("/s", repond).get("/q", repond), liste);
        expect(fautes).toEqual(expect.arrayContaining([
            expect.stringContaining("GET /s : entrée sans raison"),
            expect.stringContaining("GET /q : catégorie inconnue"),
            expect.stringContaining("GET /p (app.js) : entrée « publique » d'une route en session"),
            expect.stringContaining("GET /s (app.js) : entrée « soi » d'une route sans session"),
        ]));
    });
    test("une garde préalable et un montage technique nouveaux échouent, y compris sans chemin dans un routeur", () => {
        const fautes = essai((app, f) => {
            app.post("/j", garde("session"));
            app.use("/oidc", function fournisseur(req, res) { res.end(); });
            app.use("/r", routeur(f, "r.js", (r) => r.use(function repondTout(req, res) { res.end(); })));
        });
        expect(fautes).toEqual([
            expect.stringContaining("POST /j (garde préalable) (app.js) : ni droit"),
            expect.stringContaining("MONTAGE /oidc fournisseur (app.js) : montage technique absent"),
            expect.stringContaining("MONTAGE /r repondTout (r.js) : montage technique absent"),
        ]);
    });
});

// ---- L'app réelle
const { default: app } = await import("../../app.js");
const routeurs = await fichiersDesRouteurs(new URL("../../routes/", import.meta.url));
const inventaire = parcourirApp(app, { fichierDe: (r) => routeurs.get(r) ?? null });

test("les gardes de l'app sont marquées : droits, ancien contrôle et session", () => {
    const natures = new Set(inventaire.declarations.flatMap((d) => d.gardes.map((g) => g.nature)));
    expect(inventaire.declarations.length).toBeGreaterThan(600);
    expect([...natures]).toEqual(expect.arrayContaining(["session", "droit", "ancien"]));
});

test("chaque route de l'app exige un droit nommé de matrice.js, ou figure dans la liste blanche justifiée", () => {
    const liste = [...PUBLIQUES, ...TECHNIQUES, ...ADAPTATEURS, ...SOI_1, ...SOI_2];
    const fautes = controler(inventaire, liste, { droitsConnus: Object.keys(DROITS), fichiersAdaptateurs: FICHIERS_ADAPTATEURS });
    expect(fautes).toEqual([]);
});
