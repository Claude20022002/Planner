// Rôle : exercer les vraies routes et résolveurs avec deux écoles simulées.
import { jest } from "@jest/globals";
import express from "express";
import request from "supertest";
import { dansEtablissement } from "../../contexte/etablissement.js";

const comptes = {
    DIR: { rolesComptes: [{ role: "direction" }] },
    PLN: { rolesComptes: [{ role: "resp_planification" }], porteesRoles: [{ role: "resp_planification", type: "ecole" }] },
    PLN_F: { rolesComptes: [{ role: "resp_planification" }], porteesRoles: [{ role: "resp_planification", type: "filiere" }] },
    ENS: { rolesComptes: [{ role: "enseignant" }] },
};
jest.unstable_mockModule("../../middleware/authMiddleware.js", () => ({
    optionalAuth: (req, res, next) => next(),
    authenticateToken: (req, res, next) => {
        req.user = comptes[req.get("Compte")];
        return req.user ? next() : res.sendStatus(401);
    },
}));
const { default: generation } = await import("../../routes/generationAutomatiqueRoutes.js");
const { default: conflits } = await import("../../routes/conflitRoutes.js");
const { ciblesDuConflit, resoudreConflitsObsoletes } = await import("../../services/planning/seances.js");
const { expliquerConflit } = await import("../../services/planning/explicationsConflits.js");

const ligne = (type, donnees) => ({ ...donnees, toJSON: () => ({ ...donnees, type }) });
const ecole = (nom, taille, type) => {
    const lignes = Array.from({ length: taille }, (_, i) => ({ id: `${nom}-${i}` }));
    const session = ligne("session", { id_generation_session: 12, status: "running", config: { explications: { lignes } } });
    const ancienne = ligne("session", { id_generation_session: 13, config: { rapport: { resume: { seances_creees: 4 } } } });
    const conflit = ligne("conflit", { id_conflit: 12, type_conflit: type, resolu: true, description: nom });
    return {
        sequelize: {}, modeles: {
            GenerationSession: {
                findAll: async () => [session, ancienne],
                findByPk: jest.fn(async (id) => ({ 12: session, 13: ancienne })[id]),
            },
            Conflit: {
                findByPk: async () => conflit,
                findAll: jest.fn(async ({ group }) => group ? [{ type_conflit: type, total: taille }] : [conflit]),
            },
            Affectation: {},
        },
    };
};

const a = ecole("Alpha", 105, "salle");
const b = ecole("Beta", 2, "groupe");

test.each(["enseignant commun", "enseignant retiré", "créneau absent"])(
    "le conflit d’enseignant est réévalué avec %s", async (cas) => {
        const creneau = { heure_debut: "09:00", heure_fin: "10:00", variante: "ramadan" };
        const seance = (id, services, horaire) => ({
            id_affectation: id, date_seance: "2030-03-04", statut: "planifie", id_user_enseignant: null,
            enseignement: { services: services.map((id_user) => ({ role: "co_enseignant", id_user })) },
            creneau: horaire,
        });
        const partage = cas === "enseignant commun";
        const paire = [seance(1, [9], creneau), seance(2, cas === "enseignant retiré" ? [] : [9],
            cas === "créneau absent" ? null : creneau)];
        const conflit = { affectations: paire, type_conflit: "enseignant", resolu: false, update: jest.fn() };
        const modeles = {
            Affectation: { findByPk: async (id) => paire.find((a) => a.id_affectation === id) },
            Conflit: { findAll: async () => [conflit] },
            ConflitAffectation: { findAll: async () => [{ id_conflit: 1 }] },
            Users: { findAll: async ({ where }) => {
                expect(where.id_user).toEqual([9]);
                return [{ id_user: 9, prenom: "Camille", nom: "Roy" }];
            } },
        };
        await dansEtablissement({ sequelize: {}, modeles }, async () => {
            expect(await ciblesDuConflit("enseignant", ...paire)).toEqual(partage ? [9] : []);
            const explication = await expliquerConflit(conflit);
            expect(explication.cibles).toEqual(partage ? [{ type: "enseignant", id: 9, libelle: "Camille Roy" }] : []);
            expect(await resoudreConflitsObsoletes(1)).toBe(partage ? 0 : 1);
            if (partage) expect(conflit.update).not.toHaveBeenCalled();
            else expect(conflit.update).toHaveBeenCalledWith({ resolu: true, date_resolution: expect.any(Date) }, { transaction: undefined });
        });
    },
);

const app = express();
app.use((req, res, next) => dansEtablissement(req.get("Ecole") === "B" ? b : a, next));
app.use("/generation", generation);
app.use("/conflits", conflits);

const lire = (url, compte = "DIR", ecole = "A") => request(app).get(url).set("Compte", compte).set("Ecole", ecole);

test.each(["/generation/sessions", "/generation/sessions/12", "/generation/sessions/12/explications", "/conflits/12"])(
    "DIR et PLN école lisent %s, les autres comptes sont refusés", async (url) => {
        const reponses = await Promise.all([lire(url), lire(url, "PLN"), lire(url, "PLN_F"), lire(url, "ENS"), request(app).get(url)]);
        expect(reponses.map((r) => r.status)).toEqual([200, 200, 403, 403, 401]);
    },
);

test("les sessions courantes ne renvoient que le compteur et un ancien rapport reste lisible", async () => {
    const liste = await lire("/generation/sessions");
    expect(liste.body[0]).toMatchObject({ nb_explications: 105, config: {} });
    expect(liste.body[0].config).not.toHaveProperty("explications");
    expect(liste.body[1]).toMatchObject({ nb_explications: null, config: { rapport: { resume: { seances_creees: 4 } } } });
    const { body } = await lire("/generation/sessions/13/explications");
    expect(body).toMatchObject({ disponible: false, data: [], pagination: { total: 0 } });
    expect((await lire("/generation/sessions/55/explications")).status).toBe(404);
});

test("le détail prend une lecture, borne la page et isole des sessions et conflits à identifiant égal", async () => {
    a.modeles.GenerationSession.findByPk.mockClear();
    a.modeles.Conflit.findAll.mockClear();
    const url = "/generation/sessions/12/explications?limit=500";
    const [a1, a2, b1, ca, cb, compteursA, compteursB] = await Promise.all([
        lire(url), lire(`${url}&page=2`), lire(url, "PLN", "B"), lire("/conflits/12"), lire("/conflits/12", "PLN", "B"),
        lire("/conflits"), lire("/conflits", "PLN", "B"),
    ]);
    expect(a.modeles.GenerationSession.findByPk).toHaveBeenCalledTimes(2);
    expect(a.modeles.Conflit.findAll).toHaveBeenCalledTimes(2);
    expect(a1.body.pagination).toMatchObject({ limit: 100, total: 105 });
    expect([...a1.body.data, ...a2.body.data].map((l) => l.id)).toEqual(Array.from({ length: 105 }, (_, i) => `Alpha-${i}`));
    expect(b1.body.data.map((l) => l.id)).toEqual(["Beta-0", "Beta-1"]);
    expect(ca.body.explication).toMatchObject({ code: "conflit_salle", partielle: true, cibles: [] });
    expect(cb.body.explication.code).toBe("conflit_groupe");
    expect(compteursA.body.compteurs).toEqual({ salle: 105, enseignant: 0, groupe: 0 });
    expect(compteursB.body.compteurs).toEqual({ salle: 0, enseignant: 0, groupe: 2 });
});
